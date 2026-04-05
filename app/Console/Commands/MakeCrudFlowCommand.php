<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;
use Symfony\Component\Console\Attribute\AsCommand;

#[AsCommand(name: 'make:crud-flow')]
class MakeCrudFlowCommand extends Command
{
    protected $signature = 'make:crud-flow {model : Eloquent model class (e.g. Account or App\\Models\\Account)}
                            {--api : Generate JSON API controller (under Http\\Controllers\\Api)}
                            {--inertia : Generate Inertia controller + page stubs}
                            {--not-resource : Skip JsonResource (API returns paginator/model JSON)}
                            {--not-requests : Skip FormRequest classes}
                            {--force : Overwrite files if they exist}';

    protected $description = 'Scaffold repository, services, requests, resource, and API and/or Inertia controllers from an existing Eloquent model (Inertia: Wayfinder routes + sidebar + React pages with typed links)';

    public function handle(): int
    {
        $modelClass = $this->resolveModelClass($this->argument('model'));

        if (! class_exists($modelClass)) {
            $this->error("Model class [{$modelClass}] does not exist.");

            return self::FAILURE;
        }

        if (! is_subclass_of($modelClass, Model::class)) {
            $this->error("[{$modelClass}] must extend Illuminate\\Database\\Eloquent\\Model.");

            return self::FAILURE;
        }

        $wantApi = (bool) $this->option('api');
        $wantInertia = (bool) $this->option('inertia');

        if (! $wantApi && ! $wantInertia) {
            $wantApi = true;
        }

        $withResource = ! (bool) $this->option('not-resource');
        $withRequests = ! (bool) $this->option('not-requests');
        $force = (bool) $this->option('force');

        $base = class_basename($modelClass);
        $repository = "{$base}Repository";
        $interface = "{$base}RepositoryInterface";
        $routeSegment = Str::kebab(Str::pluralStudly($base));
        $pageFolder = $routeSegment;
        $routeParam = str_replace('-', '_', Str::singular($routeSegment));

        $modelInstance = new $modelClass;
        $rulesFromModel = $this->buildValidationRules($modelInstance);

        $paths = [];

        $paths[] = $this->writeRepositoryContract($interface, $base, $force);
        $paths[] = $this->writeRepository($repository, $interface, $modelClass, $base, $force);

        foreach (['List', 'Create', 'FindById', 'Update', 'Delete'] as $suffix) {
            $paths[] = $this->writeService($base, $suffix, $repository, $interface, $force);
        }

        if ($withRequests) {
            $paths[] = $this->writeFormRequest("{$base}StoreRequest", $base, $rulesFromModel, false, $force);
            $paths[] = $this->writeFormRequest("{$base}UpdateRequest", $base, $rulesFromModel, true, $force);
        }

        if ($wantApi && $withResource) {
            $paths[] = $this->writeResource($base, $modelClass, $force);
        }

        if ($wantApi) {
            $paths[] = $this->writeApiController(
                $base,
                $repository,
                $interface,
                $withResource,
                $withRequests,
                $routeParam,
                $force
            );
            $paths[] = $this->appendApiRoutes($base, $routeSegment, $force);
        }

        if ($wantInertia) {
            $paths[] = $this->writeWebController(
                $base,
                $repository,
                $interface,
                $withRequests,
                $pageFolder,
                $routeParam,
                $force
            );
            $paths[] = $this->appendWebRoutes($base, $routeSegment, $force);
            $this->runWayfinderGenerate();
            $importAlias = Str::camel(str_replace('-', '_', $pageFolder));
            $paths[] = $this->writeInertiaPage($pageFolder, $base, $force);
            $paths[] = $this->appendSidebarNavItem(
                $pageFolder,
                Str::headline(Str::pluralStudly($base)),
                $importAlias
            );
        }

        $paths[] = $this->appendServiceProviderBinding($interface, $repository, $modelClass, $force);

        foreach (array_filter($paths) as $p) {
            $this->line($p);
        }

        $this->newLine();
        $this->info('CRUD flow generated. Review routes, validation rules, and repository filters.');
        if ($wantInertia) {
            $this->info('Inertia: Wayfinder (resources/js/routes) was regenerated; React pages use import routes from \'@/routes/{segment}\' and the sidebar entry uses routes.index().');
        }

        return self::SUCCESS;
    }

    protected function resolveModelClass(string $input): string
    {
        $input = ltrim($input, '\\');

        if (class_exists($input)) {
            return $input;
        }

        $guess = 'App\\Models\\'.$input;
        if (class_exists($guess)) {
            return $guess;
        }

        return $input;
    }

    /**
     * @return array<string, array<int, string>>
     */
    protected function buildValidationRules(Model $model): array
    {
        $fillable = $model->getFillable();
        $table = $model->getTable();

        if ($fillable === [] && $model->getGuarded() === ['*']) {
            return ['id' => ['prohibited']];
        }

        if ($fillable === [] && Schema::hasTable($table)) {
            $fillable = array_values(array_diff(
                Schema::getColumnListing($table),
                ['id', 'created_at', 'updated_at', 'deleted_at']
            ));
        }

        if ($fillable === []) {
            $fillable = ['name'];
        }

        $rules = [];
        foreach ($fillable as $column) {
            if (in_array($column, ['password', 'remember_token'], true)) {
                continue;
            }
            $rules[$column] = ['nullable', 'string', 'max:65535'];
        }

        return $rules;
    }

    protected function writeRepositoryContract(string $interface, string $base, bool $force): ?string
    {
        $path = app_path("Repositories/Contracts/{$interface}.php");
        if (! $force && File::exists($path)) {
            $this->warn("Skipped existing: {$path}");

            return null;
        }
        File::ensureDirectoryExists(dirname($path));

        $stub = <<<PHP
<?php

namespace App\Repositories\Contracts;

use App\Shared\Repositories\BaseInterface;

interface {$interface} extends BaseInterface
{
}

PHP;
        File::put($path, $stub);

        return $path;
    }

    protected function writeRepository(string $repository, string $interface, string $modelClass, string $base, bool $force): ?string
    {
        $path = app_path("Repositories/{$repository}.php");
        if (! $force && File::exists($path)) {
            $this->warn("Skipped existing: {$path}");

            return null;
        }
        File::ensureDirectoryExists(dirname($path));

        $modelShort = class_basename($modelClass);

        $stub = <<<PHP
<?php

namespace App\Repositories;

use App\Repositories\Contracts\\{$interface};
use App\Shared\Repositories\BaseRepository;
use {$modelClass};

class {$repository} extends BaseRepository implements {$interface}
{
    public function __construct()
    {
        parent::__construct(new {$modelShort});
    }

    protected function setupDefaults(): void
    {
        parent::setupDefaults();
        // Customize AllowedFilter / AllowedSort for {$base}
    }
}

PHP;
        File::put($path, $stub);

        return $path;
    }

    protected function writeService(string $base, string $suffix, string $repository, string $interface, bool $force): ?string
    {
        $class = "{$base}{$suffix}Service";
        $path = app_path("Services/{$base}/{$class}.php");
        if (! $force && File::exists($path)) {
            $this->warn("Skipped existing: {$path}");

            return null;
        }
        File::ensureDirectoryExists(dirname($path));

        $repoFqcn = "App\\Repositories\\{$repository}";
        $interfaceFqcn = "App\\Repositories\\Contracts\\{$interface}";

        $body = match ($suffix) {
            'List' => <<<'PHP'
    public function execute(int $perPage)
    {
        return $this->repository->getAll($perPage);
    }
PHP,
            'Create' => <<<'PHP'
    public function execute(array $data)
    {
        return $this->repository->create($data);
    }
PHP,
            'FindById' => <<<'PHP'
    public function execute($id)
    {
        return $this->repository->findById($id);
    }
PHP,
            'Update' => <<<'PHP'
    public function execute($id, array $data)
    {
        return $this->repository->update($id, $data);
    }
PHP,
            'Delete' => <<<'PHP'
    public function execute($id)
    {
        return $this->repository->delete($id);
    }
PHP,
            default => throw new \InvalidArgumentException($suffix),
        };

        $stub = <<<PHP
<?php

namespace App\Services\\{$base};

use App\Repositories\Contracts\\{$interface};
use App\Shared\Services\BaseService;

class {$class} extends BaseService
{
    public function __construct({$interface} \$repository)
    {
        parent::__construct(\$repository);
    }

{$body}
}

PHP;
        File::put($path, $stub);

        return $path;
    }

    /**
     * @param  array<string, array<int, string>>  $rules
     */
    protected function writeFormRequest(string $className, string $base, array $rules, bool $isUpdate, bool $force): ?string
    {
        $path = app_path("Http/Requests/{$className}.php");
        if (! $force && File::exists($path)) {
            $this->warn("Skipped existing: {$path}");

            return null;
        }

        $rulesExport = var_export($rules, true);
        $authMethod = $isUpdate ? 'sometimes' : 'required';

        $stub = <<<PHP
<?php

namespace App\Http\Requests;

use App\Shared\Http\Requests\BaseFormRequest;

class {$className} extends BaseFormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        \$rules = {$rulesExport};

        return \$rules;
    }
}

PHP;
        File::put($path, $stub);

        return $path;
    }

    protected function writeResource(string $base, string $modelClass, bool $force): ?string
    {
        $class = "{$base}Resource";
        $path = app_path("Http/Resources/{$class}.php");
        if (! $force && File::exists($path)) {
            $this->warn("Skipped existing: {$path}");

            return null;
        }
        File::ensureDirectoryExists(dirname($path));

        $stub = <<<PHP
<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class {$class} extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request \$request): array
    {
        return parent::toArray(\$request);
    }
}

PHP;
        File::put($path, $stub);

        return $path;
    }

    protected function writeApiController(
        string $base,
        string $repository,
        string $interface,
        bool $withResource,
        bool $withRequests,
        string $routeParam,
        bool $force
    ): ?string {
        $class = "{$base}Controller";
        $path = app_path("Http/Controllers/Api/{$class}.php");
        if (! $force && File::exists($path)) {
            $this->warn("Skipped existing: {$path}");

            return null;
        }
        File::ensureDirectoryExists(dirname($path));

        $storeRequest = $withRequests ? "{$base}StoreRequest" : 'Request';
        $updateRequest = $withRequests ? "{$base}UpdateRequest" : 'Request';

        if ($withResource) {
            $constructor = $this->apiControllerConstructorPlain($base);
            $resourceUse = "use App\Http\Resources\\{$base}Resource;";

            if ($withRequests) {
                $storeRequestUse = "use App\Http\Requests\\{$storeRequest};";
                $updateRequestUse = "use App\Http\Requests\\{$updateRequest};";
                $extraUses = "{$resourceUse}\n{$storeRequestUse}\n{$updateRequestUse}";
                $storeBlock = <<<PHP
    public function store({$storeRequest} \$request)
    {
        \$item = \$this->createService->execute(\$request->validated());

        return new {$base}Resource(\$item);
    }
PHP;
                $updateBlock = <<<PHP
    public function update({$updateRequest} \$request, string \$__routeParam__)
    {
        \$item = \$this->updateService->execute(\$__routeParam__, \$request->validated());

        return new {$base}Resource(\$item);
    }
PHP;
            } else {
                $extraUses = "{$resourceUse}\nuse Illuminate\Http\Request;";
                $storeBlock = <<<PHP
    public function store(Request \$request)
    {
        \$item = \$this->createService->execute(\$request->all());

        return new {$base}Resource(\$item);
    }
PHP;
                $updateBlock = <<<PHP
    public function update(Request \$request, string \$__routeParam__)
    {
        \$item = \$this->updateService->execute(\$__routeParam__, \$request->all());

        return new {$base}Resource(\$item);
    }
PHP;
            }

            $stub = <<<PHP
<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\\{$base}\\{$base}CreateService;
use App\Services\\{$base}\\{$base}DeleteService;
use App\Services\\{$base}\\{$base}FindByIdService;
use App\Services\\{$base}\\{$base}ListService;
use App\Services\\{$base}\\{$base}UpdateService;
use Illuminate\Http\Request;
{$extraUses}

class {$class} extends Controller
{
{$constructor}

    protected function getPerPage(Request \$request, int \$default = 15, int \$max = 1000): int
    {
        \$perPage = (int) \$request->query('per_page', \$default);

        return max(1, min(\$perPage, \$max));
    }

    public function index(Request \$request)
    {
        \$items = \$this->listService->execute(\$this->getPerPage(\$request));

        return {$base}Resource::collection(\$items);
    }

{$storeBlock}

    public function show(string \$__routeParam__)
    {
        \$item = \$this->findByIdService->execute(\$__routeParam__);

        return new {$base}Resource(\$item);
    }

{$updateBlock}

    public function destroy(string \$__routeParam__)
    {
        \$this->deleteService->execute(\$__routeParam__);

        return response()->json(['message' => 'Resource deleted successfully'], 200);
    }
}

PHP;
        } else {
            $extends = 'Controller';
            $useBase = 'use App\Http\Controllers\Controller;';
            $constructor = $this->apiControllerConstructorPlain($base);
            $storeBlock = $withRequests
                ? "public function store({$base}StoreRequest \$request)\n    {\n        \$item = \$this->createService->execute(\$request->validated());\n\n        return response()->json(\$item, 201);\n    }"
                : "public function store(Request \$request)\n    {\n        \$item = \$this->createService->execute(\$request->all());\n\n        return response()->json(\$item, 201);\n    }";
            $updateBlock = $withRequests
                ? "public function update({$base}UpdateRequest \$request, string \$__routeParam__)\n    {\n        \$item = \$this->updateService->execute(\$__routeParam__, \$request->validated());\n\n        return response()->json(\$item);\n    }"
                : "public function update(Request \$request, string \$__routeParam__)\n    {\n        \$item = \$this->updateService->execute(\$__routeParam__, \$request->all());\n\n        return response()->json(\$item);\n    }";

            $requestUses = $withRequests
                ? "use App\\Http\\Requests\\{$base}StoreRequest;\nuse App\\Http\\Requests\\{$base}UpdateRequest;"
                : '';

            $stub = <<<PHP
<?php

namespace App\Http\Controllers\Api;

{$useBase}
use App\Services\\{$base}\\{$base}CreateService;
use App\Services\\{$base}\\{$base}DeleteService;
use App\Services\\{$base}\\{$base}FindByIdService;
use App\Services\\{$base}\\{$base}ListService;
use App\Services\\{$base}\\{$base}UpdateService;
use Illuminate\Http\Request;
{$requestUses}

class {$class} extends {$extends}
{
{$constructor}

    protected function getPerPage(Request \$request, int \$default = 15, int \$max = 1000): int
    {
        \$perPage = (int) \$request->query('per_page', \$default);

        return max(1, min(\$perPage, \$max));
    }

    public function index(Request \$request)
    {
        \$items = \$this->listService->execute(\$this->getPerPage(\$request));

        return response()->json(\$items);
    }

    {$storeBlock}

    public function show(string \$__routeParam__)
    {
        \$item = \$this->findByIdService->execute(\$__routeParam__);

        return response()->json(\$item);
    }

    {$updateBlock}

    public function destroy(string \$__routeParam__)
    {
        \$this->deleteService->execute(\$__routeParam__);

        return response()->json(['message' => 'Resource deleted successfully'], 200);
    }
}

PHP;
        }

        $stub = str_replace('__routeParam__', $routeParam, $stub);

        File::put($path, $stub);

        return $path;
    }

    protected function apiControllerConstructorPlain(string $base): string
    {
        return <<<PHP
    public function __construct(
        protected {$base}ListService \$listService,
        protected {$base}CreateService \$createService,
        protected {$base}FindByIdService \$findByIdService,
        protected {$base}UpdateService \$updateService,
        protected {$base}DeleteService \$deleteService,
    ) {
    }
PHP;
    }

    protected function writeWebController(
        string $base,
        string $repository,
        string $interface,
        bool $withRequests,
        string $pageFolder,
        string $routeParam,
        bool $force
    ): ?string {
        $class = "{$base}Controller";
        $path = app_path("Http/Controllers/{$class}.php");
        if (! $force && File::exists($path)) {
            $this->warn("Skipped existing: {$path}");

            return null;
        }

        $storeSig = $withRequests ? "{$base}StoreRequest \$request" : 'Request $request';
        $updateSig = $withRequests ? "{$base}UpdateRequest \$request" : 'Request $request';

        $validatedStore = $withRequests ? '$request->validated()' : '$request->all()';
        $validatedUpdate = $withRequests ? '$request->validated()' : '$request->all()';

        $requestUses = $withRequests
            ? "use App\Http\Requests\\{$base}StoreRequest;\nuse App\Http\Requests\\{$base}UpdateRequest;\n"
            : '';

        $stub = <<<PHP
<?php

namespace App\Http\Controllers;

{$requestUses}use App\Services\\{$base}\\{$base}CreateService;
use App\Services\\{$base}\\{$base}DeleteService;
use App\Services\\{$base}\\{$base}FindByIdService;
use App\Services\\{$base}\\{$base}ListService;
use App\Services\\{$base}\\{$base}UpdateService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class {$class} extends Controller
{
    public function __construct(
        protected {$base}ListService \$listService,
        protected {$base}CreateService \$createService,
        protected {$base}FindByIdService \$findByIdService,
        protected {$base}UpdateService \$updateService,
        protected {$base}DeleteService \$deleteService,
    ) {
    }

    protected function perPage(Request \$request): int
    {
        \$v = (int) \$request->query('per_page', 15);

        return max(1, min(\$v, 1000));
    }

    public function index(Request \$request): Response
    {
        \$items = \$this->listService->execute(\$this->perPage(\$request));

        return Inertia::render('{$pageFolder}/index', [
            'items' => \$items,
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('{$pageFolder}/create');
    }

    public function store({$storeSig}): RedirectResponse
    {
        \$this->createService->execute({$validatedStore});

        return redirect()->route('{$pageFolder}.index')->with('success', 'Created.');
    }

    public function show(string \$__routeParam__): Response
    {
        \$item = \$this->findByIdService->execute(\$__routeParam__);

        return Inertia::render('{$pageFolder}/show', [
            'item' => \$item,
        ]);
    }

    public function edit(string \$__routeParam__): Response
    {
        \$item = \$this->findByIdService->execute(\$__routeParam__);

        return Inertia::render('{$pageFolder}/edit', [
            'item' => \$item,
        ]);
    }

    public function update({$updateSig}, string \$__routeParam__): RedirectResponse
    {
        \$this->updateService->execute(\$__routeParam__, {$validatedUpdate});

        return redirect()->route('{$pageFolder}.show', \$__routeParam__)->with('success', 'Updated.');
    }

    public function destroy(string \$__routeParam__): RedirectResponse
    {
        \$this->deleteService->execute(\$__routeParam__);

        return redirect()->route('{$pageFolder}.index')->with('success', 'Deleted.');
    }
}

PHP;

        if (! $withRequests) {
            $stub = str_replace(
                "public function store({$storeSig})",
                'public function store(Request $request)',
                $stub
            );
            $stub = str_replace(
                "public function update({$updateSig}, string \$id)",
                'public function update(Request $request, string $id)',
                $stub
            );
        }

        $stub = str_replace('__routeParam__', $routeParam, $stub);

        File::put($path, $stub);

        return $path;
    }

    protected function appendApiRoutes(string $base, string $routeSegment, bool $force): ?string
    {
        $path = base_path('routes/api.php');
        $controller = "App\\Http\\Controllers\\Api\\{$base}Controller";
        $use = "use {$controller};";
        $resourceLine = "    Route::apiResource('{$routeSegment}', {$base}Controller::class);";

        if (! File::exists($path)) {
            File::put($path, <<<PHP
<?php

use {$controller};
use Illuminate\Support\Facades\Route;

Route::name('api.')->group(function (): void {
{$resourceLine}
});

PHP);
            $this->comment('Created routes/api.php with Route::name(\'api.\') so API names do not collide with web resources (Wayfinder).');

            return $path;
        }

        $contents = File::get($path);
        if (str_contains($contents, "{$base}Controller::class")) {
            $this->warn('API route already present; skipped.');

            return null;
        }

        if (! str_contains($contents, $use)) {
            $contents = preg_replace('/<\?php\s*/', "<?php\n\n{$use}\n", $contents, 1) ?? $contents;
        }

        if (str_contains($contents, "Route::name('api.')->group")) {
            $contents = preg_replace(
                '/\n\}\);\s*$/',
                "\n{$resourceLine}\n});",
                $contents,
                1
            ) ?? $contents;
        } else {
            $this->warn('routes/api.php has no Route::name(\'api.\') group; appending a flat apiResource may duplicate Wayfinder symbols. Wrap API routes manually or run php artisan wayfinder:generate after fixing.');
            $contents = rtrim($contents)."\nRoute::apiResource('{$routeSegment}', {$base}Controller::class);\n";
        }

        File::put($path, $contents);

        return $path;
    }

    protected function appendWebRoutes(string $base, string $routeSegment, bool $force): ?string
    {
        $path = base_path('routes/web.php');
        $contents = File::get($path);

        if (str_contains($contents, "{$base}Controller::class") && str_contains($contents, "Route::resource('{$routeSegment}'")) {
            $this->warn('Web resource route already present; skipped.');

            return null;
        }

        $use = "use App\\Http\\Controllers\\{$base}Controller;";
        if (! str_contains($contents, $use)) {
            $contents = preg_replace('/<\?php\s*/', "<?php\n\n{$use}\n", $contents, 1) ?? $contents;
        }

        $resourceLine = "    Route::resource('{$routeSegment}', {$base}Controller::class);";

        $anchor = "    Route::inertia('transfer', 'transfer')->name('transfer');";
        if (str_contains($contents, $anchor)) {
            $contents = str_replace(
                $anchor,
                $anchor."\n".$resourceLine,
                $contents
            );
        } else {
            $contents .= "\nRoute::middleware(['auth', 'verified'])->group(function () {\n{$resourceLine}\n});\n";
        }

        File::put($path, $contents);

        return $path;
    }

    protected function runWayfinderGenerate(): void
    {
        try {
            Artisan::call('wayfinder:generate');
            $output = trim(Artisan::output());
            if ($output !== '') {
                $this->line($output);
            }
        } catch (\Throwable $e) {
            $this->warn('wayfinder:generate failed: '.$e->getMessage());
            $this->warn('Run manually: php artisan wayfinder:generate');
        }
    }

    protected function appendSidebarNavItem(string $pageFolder, string $title, string $importAlias): ?string
    {
        $path = resource_path('js/components/app-sidebar.tsx');
        if (! File::exists($path)) {
            return null;
        }

        $contents = File::get($path);
        $importLine = "import {$importAlias} from '@/routes/{$pageFolder}';";

        if (str_contains($contents, "@/routes/{$pageFolder}")) {
            $this->warn('Sidebar already references this route module; skipped nav item.');

            return null;
        }

        if (str_contains($contents, "href: {$importAlias}.index()")) {
            return null;
        }

        $escapedTitle = str_replace("'", "\\'", $title);

        if (! str_contains($contents, $importLine)) {
            $contents = preg_replace(
                "/(import \\{ BookOpen, FolderGit2, LayoutGrid \\} from 'lucide-react';)/",
                '$1'."\n".$importLine,
                $contents,
                1
            ) ?? $contents;
        }

        $needle = "\n    },\n];\n\nconst footerNavItems: NavItem[] = [";
        if (! str_contains($contents, $needle)) {
            $this->warn('Could not find mainNavItems closing block in app-sidebar.tsx; add the link manually.');

            return null;
        }

        $insert = "\n    },\n    {\n        title: '{$escapedTitle}',\n        href: {$importAlias}.index(),\n        icon: LayoutGrid,\n    },\n];\n\nconst footerNavItems: NavItem[] = [";

        $contents = str_replace($needle, $insert, $contents);

        File::put($path, $contents);

        return $path;
    }

    protected function writeInertiaPage(string $pageFolder, string $base, bool $force): ?string
    {
        $dir = resource_path("js/pages/{$pageFolder}");
        $index = "{$dir}/index.tsx";
        if (! $force && File::exists($index)) {
            $this->warn("Skipped existing: {$index}");

            return null;
        }
        File::ensureDirectoryExists($dir);

        $pluralTitle = Str::headline(Str::pluralStudly($base));
        $singularTitle = Str::headline(Str::studly(Str::singular($base)));
        $componentBase = $base;

        $indexTsx = <<<TSX
import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';
import ConfirmDeleteDialog from '@/components/confirm-delete-dialog';
import { ResourceActionsMenu } from '@/components/resource-actions-menu';
import { SortableTh } from '@/components/sortable-th';
import { TableToolbar } from '@/components/table-toolbar';
import { useTableQuery } from '@/hooks/use-table-query';
import routes from '@/routes/{$pageFolder}';

// TODO: import enum options for filter definitions, e.g.:
// import { StatusOptions } from '@/enums/Status';

type {$componentBase}Row = {
    id: string | number;
    [key: string]: unknown;
};

type Paginated{$componentBase} = {
    data: {$componentBase}Row[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number | null;
    to: number | null;
};

// TODO: add enum filter definitions here, e.g.:
// const FILTER_DEFINITIONS = [
//     { key: 'status', label: 'Status', options: StatusOptions.map((o) => ({ value: String(o.value), label: o.label })) },
// ];
const FILTER_DEFINITIONS: { key: string; label: string; options: { value: string; label: string }[] }[] = [];

export default function {$componentBase}Index({ items }: { items: Paginated{$componentBase} }) {
    const query = useTableQuery();
    const [deleteId, setDeleteId] = useState<string | number | null>(null);

    function confirmDelete() {
        if (deleteId === null) return;
        const id = deleteId;
        setDeleteId(null);
        router.delete(routes.destroy.url(id));
    }

    const columns = items.data.length > 0
        ? Object.keys(items.data[0]).filter((k) => k !== 'id')
        : [];

    return (
        <>
            <Head title="{$pluralTitle}" />
            <ConfirmDeleteDialog
                open={deleteId !== null}
                onOpenChange={(open) => !open && setDeleteId(null)}
                title="Delete this {$singularTitle}?"
                description="This record will be removed permanently. This action cannot be undone."
                confirmLabel="Delete {$singularTitle}"
                onConfirm={confirmDelete}
            />

            <div className="flex flex-col gap-6 p-6">
                {/* ── Header ── */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">{$pluralTitle}</h1>
                        <p className="text-sm text-muted-foreground">
                            {items.total} total
                            {items.from != null && items.to != null && (
                                <> · showing {items.from}–{items.to}</>
                            )}
                        </p>
                    </div>
                    <Link
                        href={routes.create()}
                        className="inline-flex h-9 items-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow hover:bg-primary/90"
                    >
                        + New
                    </Link>
                </div>

                {/* ── Toolbar: search · filters · per-page ── */}
                <TableToolbar
                    queryState={query.queryState}
                    onSearchChange={query.setSearch}
                    onFilterChange={query.setFilter}
                    onFilterClear={query.clearFilter}
                    onPerPageChange={query.setPerPage}
                    onReset={query.resetFilters}
                    activeFilterCount={query.activeFilterCount}
                    filterDefinitions={FILTER_DEFINITIONS}
                    searchPlaceholder="Search {$pluralTitle}…"
                />

                {/* ── Table ── */}
                <div className="overflow-hidden rounded-xl border bg-card shadow-sm">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="border-b bg-muted/40">
                                <SortableTh
                                    field="id"
                                    activeSort={query.queryState.sort}
                                    sortDir={query.queryState.sortDir}
                                    onSort={query.setSort}
                                >
                                    ID
                                </SortableTh>
                                {columns.map((col) => (
                                    <SortableTh
                                        key={col}
                                        field={col}
                                        activeSort={query.queryState.sort}
                                        sortDir={query.queryState.sortDir}
                                        onSort={query.setSort}
                                    >
                                        {col.replace(/_/g, ' ')}
                                    </SortableTh>
                                ))}
                                <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                    Actions
                                </th>
                            </tr>
                        </thead>
                        <tbody className="divide-y">
                            {items.data.length === 0 ? (
                                <tr>
                                    <td colSpan={columns.length + 2} className="px-4 py-10 text-center text-muted-foreground">
                                        No records found.
                                    </td>
                                </tr>
                            ) : (
                                items.data.map((row) => (
                                    <tr key={String(row.id)} className="transition-colors hover:bg-muted/30">
                                        <td className="px-4 py-3 font-mono text-xs text-muted-foreground">{String(row.id)}</td>
                                        {columns.map((col) => (
                                            <td key={col} className="px-4 py-3">{String(row[col] ?? '—')}</td>
                                        ))}
                                        <td className="px-4 py-3">
                                            <ResourceActionsMenu
                                                showHref={routes.show(row.id)}
                                                editHref={routes.edit(row.id)}
                                                onDelete={() => setDeleteId(row.id)}
                                            />
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* ── Pagination ── */}
                {items.last_page > 1 && (
                    <div className="flex items-center justify-between text-sm text-muted-foreground">
                        <span>Page {items.current_page} of {items.last_page}</span>
                        <div className="flex gap-2">
                            {items.current_page > 1 && (
                                <button
                                    onClick={() => query.setPage(items.current_page - 1)}
                                    className="rounded-md border px-3 py-1.5 text-sm hover:bg-muted"
                                >
                                    ← Previous
                                </button>
                            )}
                            {items.current_page < items.last_page && (
                                <button
                                    onClick={() => query.setPage(items.current_page + 1)}
                                    className="rounded-md border px-3 py-1.5 text-sm hover:bg-muted"
                                >
                                    Next →
                                </button>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </>
    );
}

{$componentBase}Index.layout = {
    breadcrumbs: [{ title: '{$pluralTitle}', href: routes.index() }],
};

TSX;

        $createTsx = <<<TSX
import { Head, Link, useForm } from '@inertiajs/react';
import routes from '@/routes/{$pageFolder}';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export default function {$componentBase}Create() {
    const { data, setData, post, processing, errors } = useForm<Record<string, string>>({});

    function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        post(routes.store.url());
    }

    return (
        <>
            <Head title="New {$singularTitle}" />
            <div className="flex flex-col gap-6 p-6">
                <div className="flex items-center gap-4">
                    <Link href={routes.index()} className="text-sm text-primary underline-offset-2 hover:underline">
                        ← Back
                    </Link>
                    <h1 className="text-2xl font-bold tracking-tight">New {$singularTitle}</h1>
                </div>
                <form onSubmit={handleSubmit} className="max-w-lg space-y-5 rounded-xl border bg-card p-6 shadow-sm">
                    {/* TODO: add your fields using <Label>, <Input> and setData() */}
                    <p className="text-sm text-muted-foreground">
                        Add fields for <code className="rounded bg-muted px-1">{$componentBase}StoreRequest</code> here.
                    </p>
                    <div className="flex justify-end gap-3 pt-2">
                        <Link href={routes.index()} className="inline-flex h-9 items-center rounded-md border bg-background px-4 text-sm shadow-sm hover:bg-muted">
                            Cancel
                        </Link>
                        <Button type="submit" disabled={processing}>
                            {processing ? 'Saving…' : 'Create'}
                        </Button>
                    </div>
                </form>
            </div>
        </>
    );
}

{$componentBase}Create.layout = {
    breadcrumbs: [
        { title: '{$pluralTitle}', href: routes.index() },
        { title: 'Create', href: routes.create() },
    ],
};

TSX;

        $showTsx = <<<TSX
import { Head, Link, router } from '@inertiajs/react';
import { ResourceActionsMenu } from '@/components/resource-actions-menu';
import routes from '@/routes/{$pageFolder}';

type {$componentBase} = {
    id: string | number;
    [key: string]: unknown;
};

export default function {$componentBase}Show({ item }: { item: {$componentBase} }) {
    function handleDelete() {
        if (!confirm('Delete this record?')) return;
        router.delete(routes.destroy.url(item.id), {
            onSuccess: () => router.visit(routes.index()),
        });
    }

    return (
        <>
            <Head title="{$singularTitle} detail" />
            <div className="flex flex-col gap-6 p-6">
                <div className="flex items-center justify-between">
                    <Link href={routes.index()} className="text-sm text-primary underline-offset-2 hover:underline">
                        ← Back
                    </Link>
                    <ResourceActionsMenu editHref={routes.edit(item.id)} onDelete={handleDelete} />
                </div>
                <div className="overflow-hidden rounded-xl border bg-card shadow-sm">
                    <dl className="divide-y">
                        {Object.entries(item).map(([key, value]) => (
                            <div key={key} className="flex items-baseline px-6 py-3">
                                <dt className="w-44 shrink-0 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                    {key.replace(/_/g, ' ')}
                                </dt>
                                <dd className="text-sm">{String(value ?? '—')}</dd>
                            </div>
                        ))}
                    </dl>
                </div>
            </div>
        </>
    );
}

{$componentBase}Show.layout = {
    breadcrumbs: [{ title: '{$pluralTitle}', href: routes.index() }],
};

TSX;

        $editTsx = <<<TSX
import { Head, Link, useForm } from '@inertiajs/react';
import routes from '@/routes/{$pageFolder}';
import { Button } from '@/components/ui/button';

type {$componentBase} = {
    id: string | number;
    [key: string]: unknown;
};

export default function {$componentBase}Edit({ item }: { item: {$componentBase} }) {
    const { data, setData, patch, processing, errors } = useForm<Record<string, string>>(
        Object.fromEntries(
            Object.entries(item)
                .filter(([k]) => k !== 'id')
                .map(([k, v]) => [k, String(v ?? '')]),
        ),
    );

    function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        patch(routes.update.url(item.id));
    }

    return (
        <>
            <Head title="Edit {$singularTitle}" />
            <div className="flex flex-col gap-6 p-6">
                <div className="flex items-center gap-4">
                    <Link href={routes.show(item.id)} className="text-sm text-primary underline-offset-2 hover:underline">
                        ← Back
                    </Link>
                    <h1 className="text-2xl font-bold tracking-tight">Edit {$singularTitle}</h1>
                </div>
                <form onSubmit={handleSubmit} className="max-w-lg space-y-5 rounded-xl border bg-card p-6 shadow-sm">
                    {/* TODO: replace with typed fields from {$componentBase}UpdateRequest */}
                    {Object.entries(data).map(([key]) => (
                        <div key={key} className="grid gap-1.5">
                            <label htmlFor={key} className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                {key.replace(/_/g, ' ')}
                            </label>
                            <input
                                id={key}
                                value={data[key]}
                                onChange={(e) => setData(key, e.target.value)}
                                className="h-9 rounded-md border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                            />
                            {errors[key] && <p className="text-xs text-destructive">{errors[key]}</p>}
                        </div>
                    ))}
                    <div className="flex justify-end gap-3 pt-2">
                        <Link href={routes.show(item.id)} className="inline-flex h-9 items-center rounded-md border bg-background px-4 text-sm shadow-sm hover:bg-muted">
                            Cancel
                        </Link>
                        <Button type="submit" disabled={processing}>
                            {processing ? 'Saving…' : 'Save changes'}
                        </Button>
                    </div>
                </form>
            </div>
        </>
    );
}

{$componentBase}Edit.layout = {
    breadcrumbs: [{ title: '{$pluralTitle}', href: routes.index() }],
};

TSX;

        File::put($index, $indexTsx);
        File::put("{$dir}/create.tsx", $createTsx);
        File::put("{$dir}/show.tsx", $showTsx);
        File::put("{$dir}/edit.tsx", $editTsx);

        return $index;
    }

    protected function appendServiceProviderBinding(string $interface, string $repository, string $modelClass, bool $force): ?string
    {
        $path = app_path('Providers/AppServiceProvider.php');
        $contents = File::get($path);

        $needle = "{$interface}::class";
        if (str_contains($contents, $needle)) {
            $this->warn('Repository binding already exists in AppServiceProvider; skipped.');

            return null;
        }

        $bind = <<<PHP

        \$this->app->bind(
            \App\Repositories\Contracts\\{$interface}::class,
            fn () => new \App\Repositories\\{$repository}()
        );
PHP;

        if (preg_match('/public function register\(\): void\s*\{\s*\n/', $contents, $m, PREG_OFFSET_CAPTURE)) {
            $contents = preg_replace(
                '/(public function register\(\): void\s*\{\s*\n)/',
                '$1'.$bind."\n",
                $contents,
                1
            );
        } else {
            $this->error('Could not inject binding into AppServiceProvider::register(). Add manually.');

            return null;
        }

        File::put($path, $contents);

        return $path;
    }
}

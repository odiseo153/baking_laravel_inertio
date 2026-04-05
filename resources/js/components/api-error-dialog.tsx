import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';

export type ApiErrorDialogProps = {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    title?: string;
    message: string;
    closeLabel?: string;
};

export default function ApiErrorDialog({
    open,
    onOpenChange,
    title = 'No se pudo completar la solicitud',
    message,
    closeLabel = 'Entendido',
}: ApiErrorDialogProps) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>{title}</DialogTitle>
                    <DialogDescription asChild>
                        <pre className="max-h-[min(50vh,320px)] overflow-y-auto whitespace-pre-wrap break-words font-sans text-sm text-muted-foreground">
                            {message}
                        </pre>
                    </DialogDescription>
                </DialogHeader>
                <DialogFooter>
                    <Button type="button" onClick={() => onOpenChange(false)}>
                        {closeLabel}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

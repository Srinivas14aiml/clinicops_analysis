
"use client";

import { useState, useEffect } from "react";
import { useFormStatus } from "react-dom";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FilePenLine, Loader2 } from "lucide-react";
import type { UpdateInventoryItemState } from "@/lib/actions";
import type { InventoryItem } from "@/lib/types";


function SubmitButton({ isPending }: { isPending: boolean }) {
  const { pending } = useFormStatus();
  const isActuallyPending = pending || isPending;
  return (
    <Button type="submit" disabled={isActuallyPending}>
      {isActuallyPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
      Update Stock
    </Button>
  );
}

interface UpdateInventoryItemFormProps {
    item: InventoryItem;
    formAction: (payload: FormData) => void;
    state: UpdateInventoryItemState | null;
    isPending: boolean;
}

export function UpdateInventoryItemForm({ item, formAction, state, isPending }: UpdateInventoryItemFormProps) {
  const [open, setOpen] = useState(false);
  
  useEffect(() => {
    if (state?.status === 'success' && state.updatedItem?.id === item.id) {
        setOpen(false);
    }
  }, [state, item.id]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon">
          <FilePenLine className="h-4 w-4" />
          <span className="sr-only">Update Item</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Update Stock: {item.itemName}</DialogTitle>
          <DialogDescription>
            Enter the new stock quantity for this item.
          </DialogDescription>
        </DialogHeader>
        <form action={formAction} className="grid gap-4 py-4">
          <input type="hidden" name="itemId" value={item.id} />
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="currentStock" className="text-right">
              New Stock
            </Label>
            <Input 
                id="currentStock" 
                name="currentStock" 
                type="number" 
                className="col-span-3"
                defaultValue={item.currentStock}
                required 
            />
          </div>
          {state?.errors?.currentStock && state.itemId === item.id && <p className="text-sm text-destructive col-start-2 col-span-3">{state.errors.currentStock}</p>}

          <DialogFooter>
            <DialogClose asChild>
                <Button variant="ghost">Cancel</Button>
            </DialogClose>
            <SubmitButton isPending={isPending} />
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

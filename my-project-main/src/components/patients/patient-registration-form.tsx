
"use client";

import { useState, useEffect, useRef, useActionState } from "react";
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
import { PlusCircle, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { registerPatient, type PatientRegistrationState } from "@/lib/actions";


function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending}>
      {pending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
      Register Patient
    </Button>
  );
}

export function PatientRegistrationForm() {
  const [open, setOpen] = useState(false);
  const { toast } = useToast();
  const [state, setState] = useState<PatientRegistrationState | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

  const handleAction = async (formData: FormData) => {
    const result = await registerPatient(null, formData);
    setState(result);
  }

  useEffect(() => {
    if (!state) return;
    if (state.status === 'success') {
      toast({
        title: "Success",
        description: state.message,
      });
      setOpen(false);
      formRef.current?.reset();
      setState(null);
    } else if (state.status === 'error') {
      toast({
        title: "Error",
        description: state.message,
        variant: "destructive",
      });
    }
  }, [state, toast]);

  return (
    <Dialog open={open} onOpenChange={(isOpen) => {
        setOpen(isOpen);
        if (!isOpen) {
            setState(null);
            formRef.current?.reset();
        }
    }}>
      <DialogTrigger asChild>
        <Button>
          <PlusCircle className="mr-2 h-4 w-4" />
          Register New Patient
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>New Patient Registration</DialogTitle>
          <DialogDescription>
            Enter the details for the new patient. Click register when you're done.
          </DialogDescription>
        </DialogHeader>
        <form ref={formRef} action={handleAction} className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="name" className="text-right">
              Name
            </Label>
            <Input id="name" name="name" className="col-span-3" required />
          </div>
           {state?.errors?.name && <p className="text-sm text-destructive col-start-2 col-span-3">{state.errors.name}</p>}
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="dateOfBirth" className="text-right">
              D.O.B.
            </Label>
            <Input id="dateOfBirth" name="dateOfBirth" type="date" className="col-span-3" required />
          </div>
          {state?.errors?.dateOfBirth && <p className="text-sm text-destructive col-start-2 col-span-3">{state.errors.dateOfBirth}</p>}
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="contact" className="text-right">
              Contact
            </Label>
            <Input id="contact" name="contact" className="col-span-3" required placeholder="Phone or email"/>
          </div>
          {state?.errors?.contact && <p className="text-sm text-destructive col-start-2 col-span-3">{state.errors.contact}</p>}
          <DialogFooter>
            <DialogClose asChild>
                <Button variant="ghost">Cancel</Button>
            </DialogClose>
            <SubmitButton />
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

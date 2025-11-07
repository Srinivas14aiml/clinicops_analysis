
'use client';

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { useToast } from "@/hooks/use-toast"
import { useAuth } from "@/lib/auth-context"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Hospital } from "lucide-react"

export default function SignupPage() {
    const [fullName, setFullName] = useState("")
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [loading, setLoading] = useState(false)
    const { signUp } = useAuth()
    const { toast } = useToast()
    const router = useRouter()

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault()
        if (!fullName || !email || !password) {
            toast({
                title: "Error",
                description: "Please fill in all fields",
                variant: "destructive",
            })
            return
        }

        setLoading(true)

        try {
            await signUp(email, password)
            toast({
                title: "Success",
                description: "Account created successfully!",
            })
            router.push('/dashboard')
        } catch (error: any) {
            console.error('Sign up error:', error)
            let errorMessage = 'Failed to create account'
      
            if (error.code) {
                switch (error.code) {
                    case 'auth/email-already-in-use':
                        errorMessage = 'An account with this email already exists'
                        break
                    case 'auth/invalid-email':
                        errorMessage = 'Please enter a valid email address'
                        break
                    case 'auth/weak-password':
                        errorMessage = 'Password should be at least 6 characters'
                        break
                    default:
                        errorMessage = error.message || 'An error occurred during sign up'
                }
            }
      
            toast({
                title: "Error",
                description: errorMessage,
                variant: "destructive",
            })
        } finally {
            setLoading(false)
        }
    }

  return (
    <div className="flex items-center justify-center min-h-screen bg-background">
        <div className="absolute top-4 left-4 z-20 flex items-center gap-2 text-white">
            <Hospital className="h-8 w-8" />
            <span className="text-xl font-bold">ClinicOps</span>
        </div>
        <Card className="mx-auto max-w-sm">
        <CardHeader>
            <CardTitle className="text-xl">Sign Up</CardTitle>
            <CardDescription>
            Enter your information to create an account
            </CardDescription>
        </CardHeader>
                <CardContent>
                    <form onSubmit={handleSubmit} className="grid gap-4">
            <div className="grid gap-4">
            <div className="grid gap-2">
                <Label htmlFor="full-name">Full name</Label>
                                <Input
                                    id="full-name"
                                    placeholder="Max Robinson"
                                    required
                                    value={fullName}
                                    onChange={(e) => setFullName(e.target.value)}
                                    disabled={loading}
                                />
            </div>
            <div className="grid gap-2">
                <Label htmlFor="email">Email</Label>
                <Input
                                    id="email"
                                    type="email"
                                    placeholder="m@example.com"
                                    required
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    disabled={loading}
                />
            </div>
            <div className="grid gap-2">
                <Label htmlFor="password">Password</Label>
                                <Input
                                    id="password"
                                    type="password"
                                    required
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    disabled={loading}
                                />
            </div>
                        <Button type="submit" className="w-full" disabled={loading}>
                                {loading ? "Creating account..." : "Create an account"}
            </Button>
                        <Button type="button" variant="outline" className="w-full" disabled={loading}>
                Sign up with Google
            </Button>
            </div>
            <div className="mt-4 text-center text-sm">
            Already have an account?{" "}
            <Link href="/login" className="underline">
                Log in
            </Link>
            </div>
          </form>
      </CardContent>
        </Card>
    </div>
  )
}

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation } from '@tanstack/react-query';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { Eye, EyeOff, Loader2 } from 'lucide-react';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { authService } from '@/services/auth';
import { isAuthenticated } from '@/lib/api';
import type { SignupRequest } from '@/types/user';

const signupSchema = z
    .object({
        name: z.string().min(1, 'Name is required').min(2, 'Name must be at least 2 characters'),
        email: z.string().min(1, 'Email is required').email('Please enter a valid email address'),
        password: z.string().min(1, 'Password is required').min(8, 'Password must be at least 8 characters'),
        confirmPassword: z.string().min(1, 'Please confirm your password')
    })
    .refine(data => data.password === data.confirmPassword, {
        message: "Passwords don't match",
        path: ['confirmPassword']
    });

type SignupFormData = z.infer<typeof signupSchema>;

export const SignupPage = () => {
    const navigate = useNavigate();
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const {
        register,
        handleSubmit,
        formState: { errors }
    } = useForm<SignupFormData>({
        resolver: zodResolver(signupSchema)
    });

    const signupMutation = useMutation({
        mutationFn: (userData: SignupRequest) => authService.register(userData),
        onSuccess: () => {
            toast.success('Account created successfully! Please sign in.');
            navigate('/login');
        },
        onError: (error: any) => {
            const message = error?.response?.data?.message || 'Registration failed. Please try again.';
            toast.error(message);
        }
    });

    const onSubmit = (data: SignupFormData) => {
        const signupData = {
            name: data.name,
            email: data.email,
            password: data.password
        };
        signupMutation.mutate(signupData);
    };

    // Redirect if already authenticated
    if (isAuthenticated()) {
        return (
            <Navigate
                to='/'
                replace
            />
        );
    }

    return (
        <div className='min-h-screen flex items-center justify-center bg-background px-4'>
            <Card className='w-full max-w-md'>
                <CardHeader className='space-y-1'>
                    <CardTitle className='text-2xl font-bold text-center'>Sign Up</CardTitle>
                    <CardDescription className='text-center'>Create your account to get started</CardDescription>
                </CardHeader>
                <CardContent>
                    <form
                        onSubmit={handleSubmit(onSubmit)}
                        className='space-y-4'
                    >
                        <div className='space-y-2'>
                            <Label htmlFor='name'>Name</Label>
                            <Input
                                id='name'
                                type='text'
                                placeholder='Enter your name'
                                {...register('name')}
                                className={errors.name ? 'border-destructive' : ''}
                            />
                            {errors.name && <p className='text-sm text-destructive'>{errors.name.message}</p>}
                        </div>

                        <div className='space-y-2'>
                            <Label htmlFor='email'>Email</Label>
                            <Input
                                id='email'
                                type='email'
                                placeholder='Enter your email'
                                {...register('email')}
                                className={errors.email ? 'border-destructive' : ''}
                            />
                            {errors.email && <p className='text-sm text-destructive'>{errors.email.message}</p>}
                        </div>

                        <div className='space-y-2'>
                            <Label htmlFor='password'>Password</Label>
                            <div className='relative'>
                                <Input
                                    id='password'
                                    type={showPassword ? 'text' : 'password'}
                                    placeholder='Create a password'
                                    {...register('password')}
                                    className={errors.password ? 'border-destructive pr-10' : 'pr-10'}
                                />
                                <Button
                                    type='button'
                                    variant='ghost'
                                    size='sm'
                                    className='absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent'
                                    onClick={() => setShowPassword(!showPassword)}
                                >
                                    {showPassword ? (
                                        <EyeOff className='h-4 w-4 text-muted-foreground' />
                                    ) : (
                                        <Eye className='h-4 w-4 text-muted-foreground' />
                                    )}
                                </Button>
                            </div>
                            {errors.password && <p className='text-sm text-destructive'>{errors.password.message}</p>}
                        </div>

                        <div className='space-y-2'>
                            <Label htmlFor='confirmPassword'>Confirm Password</Label>
                            <div className='relative'>
                                <Input
                                    id='confirmPassword'
                                    type={showConfirmPassword ? 'text' : 'password'}
                                    placeholder='Confirm your password'
                                    {...register('confirmPassword')}
                                    className={errors.confirmPassword ? 'border-destructive pr-10' : 'pr-10'}
                                />
                                <Button
                                    type='button'
                                    variant='ghost'
                                    size='sm'
                                    className='absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent'
                                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                >
                                    {showConfirmPassword ? (
                                        <EyeOff className='h-4 w-4 text-muted-foreground' />
                                    ) : (
                                        <Eye className='h-4 w-4 text-muted-foreground' />
                                    )}
                                </Button>
                            </div>
                            {errors.confirmPassword && (
                                <p className='text-sm text-destructive'>{errors.confirmPassword.message}</p>
                            )}
                        </div>

                        <Button
                            type='submit'
                            className='w-full'
                            disabled={signupMutation.isPending}
                        >
                            {signupMutation.isPending && <Loader2 className='mr-2 h-4 w-4 animate-spin' />}
                            Sign Up
                        </Button>
                    </form>

                    <div className='mt-6 text-center text-sm'>
                        <span className='text-muted-foreground'>Already have an account? </span>
                        <Link
                            to='/login'
                            className='font-medium text-primary hover:underline'
                        >
                            Sign in
                        </Link>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
};

import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
	InputOTP,
	InputOTPGroup,
	InputOTPSlot,
} from "@/components/ui/input-otp";
import { useAuth } from "@/contexts/AuthContext";
import { Loader2, Leaf, Shield } from "lucide-react";

const Auth = () => {
	const [isLoading, setIsLoading] = useState(false);
	const [signInData, setSignInData] = useState({ email: "", password: "" });
	const [signUpData, setSignUpData] = useState({
		email: "",
		password: "",
		fullName: "",
		confirmPassword: "",
	});
	const [activeTab, setActiveTab] = useState("signin");
	const [otpValue, setOtpValue] = useState("");

	const { signIn, verifyOtp, signUp, user, otpStep } = useAuth();
	const navigate = useNavigate();
	const location = useLocation();

	const from = location.state?.from?.pathname || "/dashboard";

	useEffect(() => {
		if (user) {
			navigate(from, { replace: true });
		}
	}, [user, navigate, from]);

	const handleSignIn = async (e: React.FormEvent) => {
		e.preventDefault();
		setIsLoading(true);

		const { error, requiresOtp } = await signIn(
			signInData.email,
			signInData.password
		);

		if (!error && !requiresOtp) {
			navigate(from, { replace: true });
		}

		setIsLoading(false);
	};

	const handleOtpVerification = async (e: React.FormEvent) => {
		e.preventDefault();
		setIsLoading(true);

		const { error } = await verifyOtp(otpValue);

		if (!error) {
			navigate(from, { replace: true });
		}

		setIsLoading(false);
	};

	const handleSignUp = async (e: React.FormEvent) => {
		e.preventDefault();

		if (signUpData.password !== signUpData.confirmPassword) {
			return;
		}

		setIsLoading(true);

		const { error } = await signUp(
			signUpData.email,
			signUpData.password,
			signUpData.fullName
		);

		if (!error) {
			setActiveTab("signin");
		}

		setIsLoading(false);
	};

	return (
		<div className='min-h-screen flex items-center justify-center bg-background p-4'>
			<div className='w-full max-w-md'>
				<div className='text-center mb-8'>
					<div className='flex items-center justify-center mb-4'>
						<div className='p-3 bg-primary rounded-full'>
							<Leaf className='h-8 w-8 text-primary-foreground' />
						</div>
					</div>
					<h1 className='text-3xl font-bold text-foreground'>ICANNGROW</h1>
					<p className='text-muted-foreground mt-2'>
						Cannabis Cultivation Management System
					</p>
				</div>

				<Card>
					<CardHeader>
						<CardTitle>
							{otpStep ? (
								<div className='flex items-center gap-2'>
									<Shield className='h-5 w-5' />
									Verify Access
								</div>
							) : (
								"Welcome"
							)}
						</CardTitle>
						<CardDescription>
							{otpStep
								? "Enter the 4-digit verification code sent to your email"
								: activeTab === "signin"
								? "Sign in to your account"
								: "Create a new account"}
						</CardDescription>
					</CardHeader>
					<CardContent>
						{otpStep ? (
							<form onSubmit={handleOtpVerification} className='space-y-4'>
								<div className='space-y-2'>
									<Label htmlFor='otp'>Verification Code</Label>
									<div className='flex justify-center'>
										<InputOTP
											value={otpValue}
											onChange={setOtpValue}
											maxLength={4}>
											<InputOTPGroup>
												<InputOTPSlot index={0} />
												<InputOTPSlot index={1} />
												<InputOTPSlot index={2} />
												<InputOTPSlot index={3} />
											</InputOTPGroup>
										</InputOTP>
									</div>
								</div>
								<Button
									type='submit'
									className='w-full'
									disabled={isLoading || otpValue.length !== 4}>
									{isLoading && (
										<Loader2 className='mr-2 h-4 w-4 animate-spin' />
									)}
									Verify & Sign In
								</Button>
								<Button
									type='button'
									variant='ghost'
									className='w-full'
									onClick={() => {
										setOtpValue("");
										// In a real app, this would resend the OTP
									}}>
									Resend Code
								</Button>
							</form>
						) : (
							<Tabs value={activeTab} onValueChange={setActiveTab}>
								<TabsList className='grid w-full grid-cols-2'>
									<TabsTrigger value='signin'>Sign In</TabsTrigger>
									<TabsTrigger value='signup'>Sign Up</TabsTrigger>
								</TabsList>

								<TabsContent value='signin'>
									<form onSubmit={handleSignIn} className='space-y-4'>
										<div className='space-y-2'>
											<Label htmlFor='signin-email'>Email</Label>
											<Input
												id='signin-email'
												type='email'
												placeholder='Enter your email'
												value={signInData.email}
												onChange={(e) =>
													setSignInData({
														...signInData,
														email: e.target.value,
													})
												}
												required
											/>
										</div>
										<div className='space-y-2'>
											<Label htmlFor='signin-password'>Password</Label>
											<Input
												id='signin-password'
												type='password'
												placeholder='Enter your password'
												value={signInData.password}
												onChange={(e) =>
													setSignInData({
														...signInData,
														password: e.target.value,
													})
												}
												required
											/>
										</div>
										<Button
											type='submit'
											className='w-full'
											disabled={isLoading}>
											{isLoading && (
												<Loader2 className='mr-2 h-4 w-4 animate-spin' />
											)}
											Sign In
										</Button>
									</form>
								</TabsContent>

								<TabsContent value='signup'>
									<form onSubmit={handleSignUp} className='space-y-4'>
										<div className='space-y-2'>
											<Label htmlFor='signup-name'>Full Name</Label>
											<Input
												id='signup-name'
												type='text'
												placeholder='Enter your full name'
												value={signUpData.fullName}
												onChange={(e) =>
													setSignUpData({
														...signUpData,
														fullName: e.target.value,
													})
												}
												required
											/>
										</div>
										<div className='space-y-2'>
											<Label htmlFor='signup-email'>Email</Label>
											<Input
												id='signup-email'
												type='email'
												placeholder='Enter your email'
												value={signUpData.email}
												onChange={(e) =>
													setSignUpData({
														...signUpData,
														email: e.target.value,
													})
												}
												required
											/>
										</div>
										<div className='space-y-2'>
											<Label htmlFor='signup-password'>Password</Label>
											<Input
												id='signup-password'
												type='password'
												placeholder='Create a password'
												value={signUpData.password}
												onChange={(e) =>
													setSignUpData({
														...signUpData,
														password: e.target.value,
													})
												}
												required
											/>
										</div>
										<div className='space-y-2'>
											<Label htmlFor='signup-confirm'>Confirm Password</Label>
											<Input
												id='signup-confirm'
												type='password'
												placeholder='Confirm your password'
												value={signUpData.confirmPassword}
												onChange={(e) =>
													setSignUpData({
														...signUpData,
														confirmPassword: e.target.value,
													})
												}
												required
											/>
										</div>
										<Button
											type='submit'
											className='w-full'
											disabled={isLoading}>
											{isLoading && (
												<Loader2 className='mr-2 h-4 w-4 animate-spin' />
											)}
											Create Account
										</Button>
									</form>
								</TabsContent>
							</Tabs>
						)}
					</CardContent>
				</Card>
			</div>
		</div>
	);
};

export default Auth;

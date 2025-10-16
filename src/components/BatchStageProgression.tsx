import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "@/components/ui/dialog";
import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
	AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
	CheckCircle,
	Clock,
	Play,
	ArrowRight,
	Plus,
	FileText,
	Thermometer,
	Droplets,
} from "lucide-react";
import apiCaller from "@/lib/api-caller";
import { API_ROUTES } from "@/constants/api-routes";
import { useToast } from "@/hooks/use-toast";
import { DailyLogForm } from "./DailyLogForm";
import { format } from "date-fns";

interface BatchStage {
	id: string;
	batch_id: string;
	stage_id: string;
	status: string;
	started_at: string | null;
	completed_at: string | null;
	notes: string | null;
	stage_weight: number | null;
	stages: {
		id: string;
		name: string;
		display_name: string;
		stage_order: number;
		default_duration_days: number | null;
	};
}

interface DailyLog {
	id: string;
	date: string;
	temperature: number | null;
	humidity: number | null;
	plant_count: number | null;
	observations: string | null;
}

interface BatchStageProgressionProps {
	batchId: string;
	onStageChange?: () => void;
}

export const BatchStageProgression: React.FC<BatchStageProgressionProps> = ({
	batchId,
	onStageChange,
}) => {
	console.log(
		"🚀 BatchStageProgression: Component initialized with batchId:",
		batchId
	);
	const [batchStages, setBatchStages] = useState<BatchStage[]>([]);
	const [dailyLogs, setDailyLogs] = useState<Record<string, DailyLog[]>>({});
	const [loading, setLoading] = useState(true);
	const [showLogForm, setShowLogForm] = useState<string | null>(null);
	const { toast } = useToast();

	useEffect(() => {
		fetchBatchStages();
	}, [batchId]);

	const createMockStages = (): BatchStage[] => {
		return [
			{
				id: "mock-1",
				batch_id: batchId,
				stage_id: "cloning-id",
				status: "active",
				started_at: new Date().toISOString(),
				completed_at: null,
				notes: null,
				stage_weight: null,
				stages: {
					id: "cloning-id",
					name: "cloning",
					display_name: "Cloning",
					stage_order: 1,
					default_duration_days: 14,
				},
			},
			{
				id: "mock-2",
				batch_id: batchId,
				stage_id: "vegetative-id",
				status: "pending",
				started_at: null,
				completed_at: null,
				notes: null,
				stage_weight: null,
				stages: {
					id: "vegetative-id",
					name: "vegetative",
					display_name: "Vegetative",
					stage_order: 2,
					default_duration_days: 28,
				},
			},
			{
				id: "mock-3",
				batch_id: batchId,
				stage_id: "flowering-id",
				status: "pending",
				started_at: null,
				completed_at: null,
				notes: null,
				stage_weight: null,
				stages: {
					id: "flowering-id",
					name: "flowering",
					display_name: "Flowering",
					stage_order: 3,
					default_duration_days: 56,
				},
			},
			{
				id: "mock-4",
				batch_id: batchId,
				stage_id: "harvest-id",
				status: "pending",
				started_at: null,
				completed_at: null,
				notes: null,
				stage_weight: null,
				stages: {
					id: "harvest-id",
					name: "harvest",
					display_name: "Harvest",
					stage_order: 4,
					default_duration_days: 1,
				},
			},
			{
				id: "mock-5",
				batch_id: batchId,
				stage_id: "drying-id",
				status: "pending",
				started_at: null,
				completed_at: null,
				notes: null,
				stage_weight: null,
				stages: {
					id: "drying-id",
					name: "drying",
					display_name: "Drying",
					stage_order: 5,
					default_duration_days: 7,
				},
			},
			{
				id: "mock-6",
				batch_id: batchId,
				stage_id: "cure-id",
				status: "pending",
				started_at: null,
				completed_at: null,
				notes: null,
				stage_weight: null,
				stages: {
					id: "cure-id",
					name: "cure",
					display_name: "Curing",
					stage_order: 6,
					default_duration_days: 14,
				},
			},
			{
				id: "mock-7",
				batch_id: batchId,
				stage_id: "packaging-id",
				status: "pending",
				started_at: null,
				completed_at: null,
				notes: null,
				stage_weight: null,
				stages: {
					id: "packaging-id",
					name: "packaging",
					display_name: "Packaging",
					stage_order: 7,
					default_duration_days: 3,
				},
			},
		];
	};

	const fetchBatchStages = async () => {
		console.log(
			"🔍 BatchStageProgression: Fetching stages for batch:",
			batchId
		);
		try {
			// TODO: Implement batch stages API when available
			// For now, we'll use mock data until batch stages API is integrated
			const mockStages = createMockStages();
			setBatchStages(mockStages);
			setDailyLogs({});
		} catch (error: any) {
			console.error("Error fetching batch stages:", error);
			const errorMessage =
				error.response?.data?.error ||
				error.response?.data?.message ||
				error.message ||
				"Failed to fetch batch stages. Please try again.";
			toast({
				title: "Error",
				description: errorMessage,
				variant: "destructive",
			});
		} finally {
			setLoading(false);
		}
	};

	const handleStartStage = async (stageId: string) => {
		try {
			// TODO: Implement stage start API when available
			toast({
				title: "Stage Started",
				description: "Stage has been started successfully.",
			});

			fetchBatchStages();
			onStageChange?.();
		} catch (error: any) {
			console.error("Error starting stage:", error);
			const errorMessage =
				error.response?.data?.error ||
				error.response?.data?.message ||
				error.message ||
				"Failed to start stage. Please try again.";
			toast({
				title: "Error",
				description: errorMessage,
				variant: "destructive",
			});
		}
	};

	const handleCompleteStage = async (stageId: string) => {
		try {
			// TODO: Implement stage completion API when available
			toast({
				title: "Stage Completed",
				description: "Stage completed and next stage activated.",
			});

			fetchBatchStages();
			onStageChange?.();
		} catch (error: any) {
			console.error("Error completing stage:", error);
			const errorMessage =
				error.response?.data?.error ||
				error.response?.data?.message ||
				error.message ||
				"Failed to complete stage. Please try again.";
			toast({
				title: "Error",
				description: errorMessage,
				variant: "destructive",
			});
		}
	};

	const getStageIcon = (stageName: string) => {
		switch (stageName) {
			case "cloning":
				return "🌱";
			case "vegetative":
				return "🌿";
			case "flowering":
				return "🌸";
			case "harvest":
				return "🌾";
			case "drying":
				return "☀️";
			case "cure":
				return "📦";
			case "packaging":
				return "📦";
			default:
				return "⚙️";
		}
	};

	const getStatusColor = (status: string) => {
		switch (status) {
			case "completed":
				return "bg-success text-success-foreground";
			case "active":
				return "bg-primary text-primary-foreground";
			case "pending":
				return "bg-muted text-muted-foreground";
			default:
				return "bg-muted text-muted-foreground";
		}
	};

	const calculateDuration = (
		startedAt: string | null,
		completedAt: string | null
	) => {
		if (!startedAt) return null;
		const start = new Date(startedAt);
		const end = completedAt ? new Date(completedAt) : new Date();
		const days = Math.ceil(
			(end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)
		);
		return days;
	};

	const getLatestLog = (stageId: string) => {
		const logs = dailyLogs[stageId] || [];
		return logs[0]; // Already sorted by date desc
	};

	if (loading) {
		console.log("⏳ BatchStageProgression: Still loading...");
		return (
			<Card>
				<CardContent className='py-8'>
					<div className='text-center text-muted-foreground'>
						Loading batch stages...
					</div>
				</CardContent>
			</Card>
		);
	}

	console.log(
		"🎯 BatchStageProgression: Rendering with stages:",
		batchStages.length
	);

	const activeStage = batchStages.find((s) => s.status === "active");
	const canAdvance = activeStage && dailyLogs[activeStage.stage_id]?.length > 0;

	return (
		<div className='space-y-6'>
			<div className='flex items-center justify-between'>
				<div>
					<h3 className='text-lg font-semibold'>Stage Progression</h3>
					<p className='text-muted-foreground'>
						Progress through the cultivation lifecycle
					</p>
				</div>
				{activeStage && (
					<Dialog
						open={!!showLogForm}
						onOpenChange={(open) =>
							setShowLogForm(open ? activeStage.stage_id : null)
						}>
						<DialogTrigger asChild>
							<Button>
								<Plus className='mr-2 h-4 w-4' />
								Add Daily Log
							</Button>
						</DialogTrigger>
						<DialogContent className='sm:max-w-[600px]'>
							<DialogHeader>
								<DialogTitle>
									Add Daily Log - {activeStage.stages.display_name}
								</DialogTitle>
								<DialogDescription>
									Record environmental conditions and observations for the
									active stage
								</DialogDescription>
							</DialogHeader>
							<DailyLogForm
								batchId={batchId}
								stageId={activeStage.stage_id}
								onSuccess={() => {
									setShowLogForm(null);
									fetchBatchStages();
									toast({
										title: "Log Added",
										description: "Daily log has been added successfully.",
									});
								}}
								onCancel={() => setShowLogForm(null)}
							/>
						</DialogContent>
					</Dialog>
				)}
			</div>

			<div className='grid gap-4'>
				{batchStages.map((stage, index) => {
					const latestLog = getLatestLog(stage.stage_id);
					const duration = calculateDuration(
						stage.started_at,
						stage.completed_at
					);
					const logCount = dailyLogs[stage.stage_id]?.length || 0;
					const isActive = stage.status === "active";
					const isCompleted = stage.status === "completed";
					const isPending = stage.status === "pending";
					const isNext =
						isPending &&
						index > 0 &&
						batchStages[index - 1].status === "active";

					return (
						<Card
							key={stage.id}
							className={`transition-all ${
								isActive ? "ring-2 ring-primary" : ""
							}`}>
							<CardHeader className='pb-3'>
								<div className='flex items-center justify-between'>
									<div className='flex items-center gap-3'>
										<div className='text-2xl'>
											{getStageIcon(stage.stages.name)}
										</div>
										<div>
											<div className='flex items-center gap-2'>
												<CardTitle className='text-base'>
													{stage.stages.display_name}
												</CardTitle>
												<Badge className={getStatusColor(stage.status)}>
													{stage.status}
												</Badge>
											</div>
											<div className='flex items-center gap-4 mt-1 text-sm text-muted-foreground'>
												<span>Order {stage.stages.stage_order}</span>
												{stage.stages.default_duration_days && (
													<span>
														~{stage.stages.default_duration_days} days
													</span>
												)}
												{duration && (
													<span>
														{isCompleted ? "Completed in" : "Running for"}{" "}
														{duration} day{duration !== 1 ? "s" : ""}
													</span>
												)}
											</div>
										</div>
									</div>

									<div className='flex items-center gap-2'>
										{isCompleted && (
											<CheckCircle className='h-5 w-5 text-success' />
										)}
										{isActive && (
											<div className='flex gap-2'>
												<AlertDialog>
													<AlertDialogTrigger asChild>
														<Button size='sm' disabled={!canAdvance}>
															Complete Stage
															<ArrowRight className='ml-2 h-4 w-4' />
														</Button>
													</AlertDialogTrigger>
													<AlertDialogContent>
														<AlertDialogHeader>
															<AlertDialogTitle>
																Complete Stage
															</AlertDialogTitle>
															<AlertDialogDescription>
																Are you sure you want to complete the{" "}
																{stage.stages.display_name} stage? This will
																move the batch to the next stage and mark this
																stage as read-only.
															</AlertDialogDescription>
														</AlertDialogHeader>
														<AlertDialogFooter>
															<AlertDialogCancel>Cancel</AlertDialogCancel>
															<AlertDialogAction
																onClick={() => handleCompleteStage(stage.id)}>
																Complete Stage
															</AlertDialogAction>
														</AlertDialogFooter>
													</AlertDialogContent>
												</AlertDialog>
											</div>
										)}
										{isNext && (
											<Button
												size='sm'
												variant='outline'
												onClick={() => handleStartStage(stage.id)}>
												<Play className='mr-2 h-4 w-4' />
												Start Stage
											</Button>
										)}
										{isPending && !isNext && (
											<Clock className='h-5 w-5 text-muted-foreground' />
										)}
									</div>
								</div>
							</CardHeader>

							<CardContent>
								<div className='grid grid-cols-1 md:grid-cols-4 gap-4'>
									<div className='flex items-center gap-2'>
										<FileText className='h-4 w-4 text-muted-foreground' />
										<div>
											<div className='font-medium'>{logCount}</div>
											<div className='text-sm text-muted-foreground'>
												Daily Logs
											</div>
										</div>
									</div>

									{latestLog && (
										<>
											<div className='flex items-center gap-2'>
												<Thermometer className='h-4 w-4 text-red-500' />
												<div>
													<div className='font-medium'>
														{latestLog.temperature
															? `${latestLog.temperature}°C`
															: "-"}
													</div>
													<div className='text-sm text-muted-foreground'>
														Temperature
													</div>
												</div>
											</div>

											<div className='flex items-center gap-2'>
												<Droplets className='h-4 w-4 text-blue-500' />
												<div>
													<div className='font-medium'>
														{latestLog.humidity
															? `${latestLog.humidity}%`
															: "-"}
													</div>
													<div className='text-sm text-muted-foreground'>
														Humidity
													</div>
												</div>
											</div>

											<div className='flex items-center gap-2'>
												<div className='h-4 w-4 flex items-center justify-center text-green-600'>
													🌱
												</div>
												<div>
													<div className='font-medium'>
														{latestLog.plant_count || "-"}
													</div>
													<div className='text-sm text-muted-foreground'>
														Plant Count
													</div>
												</div>
											</div>
										</>
									)}
								</div>

								{stage.started_at && (
									<div className='mt-4 pt-4 border-t'>
										<div className='flex items-center justify-between text-sm text-muted-foreground'>
											<span>
												Started:{" "}
												{format(new Date(stage.started_at), "MMM dd, yyyy")}
											</span>
											{stage.completed_at && (
												<span>
													Completed:{" "}
													{format(new Date(stage.completed_at), "MMM dd, yyyy")}
												</span>
											)}
											{latestLog && (
												<span>
													Latest log:{" "}
													{format(new Date(latestLog.date), "MMM dd")}
												</span>
											)}
										</div>
									</div>
								)}

								{!canAdvance && isActive && (
									<div className='mt-4 p-3 bg-muted rounded-md'>
										<p className='text-sm text-muted-foreground'>
											💡 Add at least one daily log before completing this stage
										</p>
									</div>
								)}
							</CardContent>
						</Card>
					);
				})}
			</div>
		</div>
	);
};

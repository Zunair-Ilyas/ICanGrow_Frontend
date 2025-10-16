import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@/components/ui/table";
import {
	ArrowLeft,
	Plus,
	Calendar,
	MapPin,
	Sprout,
	FileText,
	ClipboardCheck,
	Edit,
	Play,
	CheckCircle,
	Clock,
	AlertCircle,
	Thermometer,
	Droplet,
} from "lucide-react";
import apiCaller from "@/lib/api-caller";
import { API_ROUTES } from "@/constants/api-routes";
import { useToast } from "@/hooks/use-toast";
import { stagesApi } from "@/services/stagesApi";
import { BatchEnvironmentalStats } from "@/components/BatchEnvironmentalStats";
import { BatchStageProgression } from "@/components/BatchStageProgression";
import { DailyLogForm } from "@/components/DailyLogForm";
import { BatchDeviations } from "@/components/BatchDeviations";

import {
	Breadcrumb,
	BreadcrumbItem,
	BreadcrumbLink,
	BreadcrumbList,
	BreadcrumbPage,
	BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";

interface Batch {
	id: string;
	name: string;
	strain: string;
	strain_id: string | null;
	room: string;
	plant_count: number;
	current_stage: string;
	status: string;
	start_date: string;
	expected_harvest_date: string | null;
	progress: number;
	created_by: string;
	created_at: string;
	updated_at: string;
	cycle_id: string;
	cycle?: {
		id: string;
		name: string;
		facility_location: string;
	};
	strains?: {
		id: string;
		name: string;
	} | null;
}

interface BatchStage {
	id: string;
	batch_id: string;
	stage_id: string;
	status: string;
	started_at: string | null;
	completed_at: string | null;
	notes: string | null;
	stage_weight: number | null;
	created_at: string;
	updated_at: string;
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
	batch_id: string;
	stage_id: string | null;
	date: string;
	temperature: number | null;
	humidity: number | null;
	co2_level: number | null;
	ph_level: number | null;
	plant_count: number | null;
	plant_variance: number | null;
	plant_variance_percentage: number | null;
	previous_plant_count: number | null;
	observations: string | null;
	actions_taken: string | null;
	logged_by: string;
	created_at: string;
	profiles: {
		full_name: string;
	} | null;
}

const BatchDetail = () => {
	const { batchId } = useParams<{ batchId: string }>();
	const navigate = useNavigate();
	const { toast } = useToast();

	const [batch, setBatch] = useState<Batch | null>(null);
	const [batchStages, setBatchStages] = useState<BatchStage[]>([]);
	const [dailyLogs, setDailyLogs] = useState<DailyLog[]>([]);
	const [loading, setLoading] = useState(true);
	const [showLogDialog, setShowLogDialog] = useState(false);
	const [activeTab, setActiveTab] = useState("overview");
	const [viewingLog, setViewingLog] = useState<DailyLog | null>(null);

	useEffect(() => {
		if (batchId) {
			fetchBatchDetails();
			fetchBatchStages();
			fetchDailyLogs();
		}
	}, [batchId]);

	const fetchBatchDetails = async () => {
		try {
			const response = await apiCaller(
				API_ROUTES.ERP.BATCHES.DETAILS(batchId!),
				"GET"
			);
			setBatch(response.data.data);
		} catch (error: any) {
			console.error("Error fetching batch details:", error);
			const errorMessage =
				error.response?.data?.error ||
				error.response?.data?.message ||
				error.message ||
				"Failed to fetch batch details. Please try again.";
			toast({
				title: "Error",
				description: errorMessage,
				variant: "destructive",
			});
		} finally {
			setLoading(false);
		}
	};

	const fetchBatchStages = async () => {
		try {
			// TODO: Implement batch stages API when available
			// For now, we'll set empty array until batch stages API is integrated
			setBatchStages([]);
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
		}
	};

	const createBatchStages = async () => {
		try {
			console.log("Creating batch stages for batch:", batchId);

			// First, get all active stages
			const stagesResponse = await stagesApi.getStages({ is_active: true });
			const stages = stagesResponse.data;

			if (!stages || stages.length === 0) {
				console.error("No active stages found");
				return;
			}

			console.log("Found stages:", stages);

			// Create batch_stages records for each stage
			const batchStagesData = stages.map((stage, index) => ({
				stage_id: stage.id,
				status: index === 0 ? "active" : "pending", // First stage is active
				started_at: index === 0 ? new Date().toISOString() : null,
				notes: "Auto-created stage",
			}));

			const createdStagesResponse = await stagesApi.createBatchStages(batchId, batchStagesData);
			const createdStages = createdStagesResponse.data;

			console.log("Created batch stages:", createdStages);

			// Sort by stage order
			const sortedData = (createdStages || []).sort(
				(a, b) => (a.stages?.stage_order || 0) - (b.stages?.stage_order || 0)
			);

			setBatchStages(sortedData);

			toast({
				title: "Stages Created",
				description: "Batch stages have been created successfully.",
			});
		} catch (error) {
			console.error("Error creating batch stages:", error);
			toast({
				title: "Error",
				description: "Failed to create batch stages. Please try again.",
				variant: "destructive",
			});
		}
	};

	const fetchDailyLogs = async () => {
		
		try {
			// TODO: Implement daily logs API when available
			// For now, we'll set empty array until daily logs API is integrated
			setDailyLogs([]);
		} catch (error: any) {
			console.error("Error fetching daily logs:", error);
			const errorMessage =
				error.response?.data?.error ||
				error.response?.data?.message ||
				error.message ||
				"Failed to fetch daily logs. Please try again.";
			toast({
				title: "Error",
				description: errorMessage,
				variant: "destructive",
			});
		}
	};

	const handleLogSuccess = () => {
		setShowLogDialog(false);
		fetchDailyLogs();
		toast({
			title: "Success",
			description: "Daily log has been saved successfully.",
		});
	};

	const getStatusBadgeColor = (status: string) => {
		switch (status) {
			case "active":
				return "bg-green-100 text-green-800";
			case "harvested":
				return "bg-blue-100 text-blue-800";
			case "packaged":
				return "bg-purple-100 text-purple-800";
			case "archived":
				return "bg-gray-100 text-gray-800";
			default:
				return "bg-gray-100 text-gray-800";
		}
	};

	const getStageBadgeColor = (stage: string) => {
		switch (stage) {
			case "cloning":
				return "bg-yellow-100 text-yellow-800";
			case "vegetative":
				return "bg-green-100 text-green-800";
			case "flowering":
				return "bg-purple-100 text-purple-800";
			case "harvest":
				return "bg-orange-100 text-orange-800";
			case "curing":
				return "bg-blue-100 text-blue-800";
			case "packaging":
				return "bg-indigo-100 text-indigo-800";
			default:
				return "bg-gray-100 text-gray-800";
		}
	};

	const getStageStatusIcon = (status: string) => {
		switch (status) {
			case "completed":
				return <CheckCircle className='h-4 w-4 text-green-600' />;
			case "active":
				return <Play className='h-4 w-4 text-blue-600' />;
			case "pending":
				return <Clock className='h-4 w-4 text-gray-400' />;
			default:
				return <AlertCircle className='h-4 w-4 text-gray-400' />;
		}
	};

	const handleStartStage = async (stageId: string) => {
		try {
			await stagesApi.activateBatchStage(stageId);

			toast({
				title: "Stage Started",
				description: "Stage has been started successfully.",
			});

			fetchBatchStages();
		} catch (error) {
			console.error("Error starting stage:", error);
			toast({
				title: "Error",
				description: "Failed to start stage. Please try again.",
				variant: "destructive",
			});
		}
	};

	const handleCompleteStageAndMoveNext = async (
		currentStageId: string,
		currentStageOrder: number
	) => {
		try {
			// Complete current stage
			await stagesApi.completeBatchStage(currentStageId);

			// Find and activate next stage if it exists
			const nextStage = batchStages.find(
				(s) => s.stages.stage_order === currentStageOrder + 1
			);
			if (nextStage) {
				await stagesApi.activateBatchStage(nextStage.id);

				toast({
					title: "Stage Advanced",
					description: `Moved from ${
						batchStages.find((s) => s.id === currentStageId)?.stages
							.display_name
					} to ${nextStage.stages.display_name}`,
				});

				// Navigate to the new active stage
				navigate(`/batches/${batchId}/stages/${nextStage.id}`);
			} else {
				toast({
					title: "Stage Completed",
					description: "Final stage completed successfully.",
				});
			}

			fetchBatchStages();
		} catch (error) {
			console.error("Error completing stage:", error);
			toast({
				title: "Error",
				description: "Failed to complete stage. Please try again.",
				variant: "destructive",
			});
		}
	};

	// Function to check if a stage can be started (previous stage must be completed)
	const canStartStage = (stageOrder: number) => {
		if (stageOrder === 1) return true; // First stage can always be started

		const previousStage = batchStages.find(
			(s) => s.stages.stage_order === stageOrder - 1
		);
		return previousStage?.status === "completed";
	};

	if (loading) {
		return (
			<div className='space-y-6'>
				<div className='text-center py-4'>
					<p className='text-muted-foreground'>Loading batch details...</p>
				</div>
			</div>
		);
	}

	if (!batch) {
		return (
			<div className='space-y-6'>
				<div className='text-center py-4'>
					<p className='text-muted-foreground'>Batch not found</p>
					<Button
						variant='outline'
						onClick={() => navigate("/batches")}
						className='mt-4'>
						<ArrowLeft className='mr-2 h-4 w-4' />
						Back to Batches
					</Button>
				</div>
			</div>
		);
	}

	const strainName = batch.strains?.name || batch.strain || "Unknown";

	return (
		<div className='space-y-6'>
			{/* Breadcrumb Navigation */}
			<Breadcrumb>
				<BreadcrumbList>
					<BreadcrumbItem>
						<BreadcrumbLink
							onClick={() => navigate("/growth-cycles")}
							className='cursor-pointer'>
							Growth Cycles
						</BreadcrumbLink>
					</BreadcrumbItem>
					<BreadcrumbSeparator />
					<BreadcrumbItem>
						<BreadcrumbLink
							onClick={() => navigate(`/cycles/${batch.cycle_id}`)}
							className='cursor-pointer'>
							{batch.cycle?.name}
						</BreadcrumbLink>
					</BreadcrumbItem>
					<BreadcrumbSeparator />
					<BreadcrumbItem>
						<BreadcrumbPage>{batch.name}</BreadcrumbPage>
					</BreadcrumbItem>
				</BreadcrumbList>
			</Breadcrumb>

			{/* Header */}
			<div className='flex items-center justify-between'>
				<div className='flex items-center space-x-4'>
					<Button
						variant='outline'
						size='sm'
						onClick={() => navigate("/batches")}>
						<ArrowLeft className='mr-2 h-4 w-4' />
						Back
					</Button>
					<div>
						<h1 className='text-3xl font-bold text-foreground'>{batch.name}</h1>
						<div className='flex items-center space-x-4 mt-2'>
							<Badge className={getStatusBadgeColor(batch.status)}>
								{batch.status}
							</Badge>
							<Badge className={getStageBadgeColor(batch.current_stage)}>
								{batch.current_stage}
							</Badge>
							<span className='text-muted-foreground flex items-center'>
								<MapPin className='mr-1 h-4 w-4' />
								{batch.room}
							</span>
							<span className='text-muted-foreground flex items-center'>
								<Sprout className='mr-1 h-4 w-4' />
								{strainName}
							</span>
						</div>
					</div>
				</div>
				<div className='flex space-x-2'>
					<Button variant='outline'>
						<Edit className='mr-2 h-4 w-4' />
						Edit Batch
					</Button>
				</div>
			</div>

			{/* Stage Management Call-to-Action */}
			<Card className='bg-muted/30 border-primary/20'>
				<CardContent className='pt-6'>
					<div className='flex items-center justify-between'>
						<div className='flex items-center space-x-3'>
							<div className='p-2 bg-primary/10 rounded-lg'>
								<ClipboardCheck className='h-5 w-5 text-primary' />
							</div>
							<div>
								<h3 className='font-semibold text-foreground'>
									Manage Stages for This Batch
								</h3>
								<p className='text-muted-foreground text-sm'>
									View, start, complete, and track stage progression for{" "}
									{batch.name}
								</p>
							</div>
						</div>
						<Button
							onClick={() => {
								setActiveTab("stages");
								toast({
									title: "Stage Management",
									description:
										"Switched to stage progression view. You can now manage your cultivation stages.",
								});
								// Scroll to tabs section after a brief delay to ensure tab content is rendered
								setTimeout(() => {
									const stageContent = document.querySelector(
										'[data-state="active"][role="tabpanel"]'
									) as HTMLElement;
									if (stageContent) {
										stageContent.scrollIntoView({
											behavior: "smooth",
											block: "start",
										});
										// Add a subtle highlight effect
										stageContent.style.transition = "box-shadow 0.3s ease";
										stageContent.style.boxShadow =
											"0 0 0 2px hsl(var(--primary))";
										setTimeout(() => {
											stageContent.style.boxShadow = "";
										}, 2000);
									}
								}, 300);
							}}
							className='bg-primary hover:bg-primary/90'>
							<ClipboardCheck className='mr-2 h-4 w-4' />
							Manage Stages
						</Button>
					</div>
				</CardContent>
			</Card>

			{/* Progress Bar */}
			<Card>
				<CardContent className='pt-6'>
					<div className='flex items-center justify-between mb-2'>
						<span className='text-sm font-medium'>Overall Progress</span>
						<span className='text-sm text-muted-foreground'>
							{batch.progress}%
						</span>
					</div>
					<Progress value={batch.progress} className='w-full' />
				</CardContent>
			</Card>

			{/* Tabs */}
			<Tabs value={activeTab} onValueChange={setActiveTab}>
				<TabsList className='grid w-full grid-cols-5'>
					<TabsTrigger value='overview'>Overview</TabsTrigger>
					<TabsTrigger value='stages'>Stage Progression</TabsTrigger>
					<TabsTrigger value='daily-logs'>Daily Logs</TabsTrigger>
					<TabsTrigger value='deviations'>Deviations</TabsTrigger>
					<TabsTrigger value='photos'>Photos</TabsTrigger>
				</TabsList>

				<TabsContent value='overview' className='space-y-6'>
					<div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
						{/* Batch Information */}
						<Card>
							<CardHeader>
								<CardTitle className='flex items-center'>
									<Sprout className='mr-2 h-5 w-5' />
									Batch Information
								</CardTitle>
							</CardHeader>
							<CardContent className='space-y-4'>
								<div>
									<label className='text-sm font-medium text-muted-foreground'>
										Growth Cycle
									</label>
									<p className='text-foreground'>{batch.cycle?.name}</p>
								</div>
								<div>
									<label className='text-sm font-medium text-muted-foreground'>
										Strain
									</label>
									<p className='text-foreground'>{strainName}</p>
								</div>
								<div>
									<label className='text-sm font-medium text-muted-foreground'>
										Room
									</label>
									<p className='text-foreground'>{batch.room}</p>
								</div>
								<div>
									<label className='text-sm font-medium text-muted-foreground'>
										Plant Count
									</label>
									<p className='text-foreground'>
										{batch.plant_count.toLocaleString()}
									</p>
								</div>
								<div>
									<label className='text-sm font-medium text-muted-foreground'>
										Start Date
									</label>
									<p className='text-foreground'>
										{new Date(batch.start_date).toLocaleDateString()}
									</p>
								</div>
								<div>
									<label className='text-sm font-medium text-muted-foreground'>
										Expected Harvest
									</label>
									<p className='text-foreground'>
										{batch.expected_harvest_date
											? new Date(
													batch.expected_harvest_date
											  ).toLocaleDateString()
											: "Not set"}
									</p>
								</div>
							</CardContent>
						</Card>

						{/* Current Status */}
						<Card>
							<CardHeader>
								<CardTitle>Current Status</CardTitle>
								<CardDescription>
									Current stage and progress information
								</CardDescription>
							</CardHeader>
							<CardContent className='space-y-4'>
								<div>
									<label className='text-sm font-medium text-muted-foreground'>
										Current Stage
									</label>
									<div className='mt-1'>
										<Badge className={getStageBadgeColor(batch.current_stage)}>
											{batch.current_stage}
										</Badge>
									</div>
								</div>
								<div>
									<label className='text-sm font-medium text-muted-foreground'>
										Status
									</label>
									<div className='mt-1'>
										<Badge className={getStatusBadgeColor(batch.status)}>
											{batch.status}
										</Badge>
									</div>
								</div>
								<div>
									<label className='text-sm font-medium text-muted-foreground'>
										Progress
									</label>
									<div className='flex items-center gap-2 mt-1'>
										<Progress value={batch.progress} className='flex-1' />
										<span className='text-sm font-medium'>
											{batch.progress}%
										</span>
									</div>
								</div>
								<div>
									<label className='text-sm font-medium text-muted-foreground'>
										Last Updated
									</label>
									<p className='text-foreground'>
										{new Date(batch.updated_at).toLocaleDateString()}
									</p>
								</div>
							</CardContent>
						</Card>
					</div>
				</TabsContent>

				<TabsContent value='stages' className='space-y-4'>
					<BatchStageProgression
						batchId={batchId!}
						onStageChange={() => {
							fetchBatchDetails();
							fetchBatchStages();
						}}
					/>
				</TabsContent>

				<TabsContent value='daily-logs' className='space-y-4'>
					<div className='flex justify-between items-center'>
						<div>
							<h3 className='text-lg font-semibold'>Daily Logs</h3>
							<p className='text-muted-foreground'>
								Recent daily logs for this batch
							</p>
						</div>
						<Dialog open={showLogDialog} onOpenChange={setShowLogDialog}>
							<DialogTrigger asChild>
								<Button>
									<Plus className='mr-2 h-4 w-4' />
									Add Daily Log
								</Button>
							</DialogTrigger>
							<DialogContent className='max-w-4xl max-h-[90vh] overflow-y-auto'>
								<DialogHeader>
									<DialogTitle>Add Daily Log</DialogTitle>
									<DialogDescription>
										Record daily observations and environmental data for{" "}
										{batch.name}
									</DialogDescription>
								</DialogHeader>
								<DailyLogForm
									batchId={batchId!}
									stageId={
										batchStages.find((s) => s.status === "active")?.id ||
										batchStages[0]?.id ||
										"381a1fa4-6b6b-472e-b25d-b8282740ebdc"
									}
									onSuccess={handleLogSuccess}
									onCancel={() => setShowLogDialog(false)}
								/>
							</DialogContent>
						</Dialog>
					</div>

					{/* Daily Log View Dialog */}
					<Dialog open={!!viewingLog} onOpenChange={() => setViewingLog(null)}>
						<DialogContent className='max-w-2xl'>
							<DialogHeader>
								<DialogTitle>Daily Log Details</DialogTitle>
								<DialogDescription>
									{viewingLog &&
										`Log entry from ${new Date(
											viewingLog.date
										).toLocaleDateString()}`}
								</DialogDescription>
							</DialogHeader>
							{viewingLog && (
								<div className='space-y-4'>
									<div className='grid grid-cols-2 gap-4'>
										<div>
											<Label className='text-sm font-medium text-muted-foreground'>
												Date
											</Label>
											<p className='text-foreground'>
												{new Date(viewingLog.date).toLocaleDateString()}
											</p>
										</div>
										<div>
											<Label className='text-sm font-medium text-muted-foreground'>
												Logged By
											</Label>
											<p className='text-foreground'>
												{viewingLog.profiles?.full_name || "Unknown"}
											</p>
										</div>
									</div>

									<div className='grid grid-cols-2 lg:grid-cols-4 gap-4'>
										<div>
											<Label className='text-sm font-medium text-muted-foreground'>
												Temperature
											</Label>
											<p className='text-foreground flex items-center gap-1'>
												<Thermometer className='h-4 w-4' />
												{viewingLog.temperature
													? `${viewingLog.temperature}°C`
													: "Not recorded"}
											</p>
										</div>
										<div>
											<Label className='text-sm font-medium text-muted-foreground'>
												Humidity
											</Label>
											<p className='text-foreground flex items-center gap-1'>
												<Droplet className='h-4 w-4' />
												{viewingLog.humidity
													? `${viewingLog.humidity}%`
													: "Not recorded"}
											</p>
										</div>
										<div>
											<Label className='text-sm font-medium text-muted-foreground'>
												CO₂ Level
											</Label>
											<p className='text-foreground'>
												{viewingLog.co2_level
													? `${viewingLog.co2_level} ppm`
													: "Not recorded"}
											</p>
										</div>
										<div>
											<Label className='text-sm font-medium text-muted-foreground'>
												pH Level
											</Label>
											<p className='text-foreground'>
												{viewingLog.ph_level
													? viewingLog.ph_level
													: "Not recorded"}
											</p>
										</div>
									</div>

									<div className='grid grid-cols-2 gap-4'>
										<div>
											<Label className='text-sm font-medium text-muted-foreground'>
												Plant Count
											</Label>
											<p className='text-foreground'>
												{viewingLog.plant_count
													? viewingLog.plant_count.toLocaleString()
													: "Not recorded"}
											</p>
										</div>
										<div>
											<Label className='text-sm font-medium text-muted-foreground'>
												Plant Variance
											</Label>
											<div className='flex items-center gap-2'>
												{viewingLog.plant_variance !== null &&
												viewingLog.plant_variance !== 0 ? (
													<Badge
														variant={
															viewingLog.plant_variance < 0
																? "destructive"
																: "secondary"
														}>
														{viewingLog.plant_variance > 0 ? "+" : ""}
														{viewingLog.plant_variance}
														{viewingLog.plant_variance_percentage
															? ` (${viewingLog.plant_variance_percentage}%)`
															: ""}
													</Badge>
												) : (
													<span className='text-foreground'>No variance</span>
												)}
											</div>
										</div>
									</div>

									{viewingLog.observations && (
										<div>
											<Label className='text-sm font-medium text-muted-foreground'>
												Observations
											</Label>
											<p className='text-foreground mt-1 p-3 bg-muted rounded-md'>
												{viewingLog.observations}
											</p>
										</div>
									)}

									{viewingLog.actions_taken && (
										<div>
											<Label className='text-sm font-medium text-muted-foreground'>
												Actions Taken
											</Label>
											<p className='text-foreground mt-1 p-3 bg-muted rounded-md'>
												{viewingLog.actions_taken}
											</p>
										</div>
									)}
								</div>
							)}
						</DialogContent>
					</Dialog>

					{dailyLogs.length === 0 ? (
						<Card>
							<CardContent className='text-center py-8'>
								<FileText className='mx-auto h-12 w-12 text-muted-foreground mb-4' />
								<h3 className='text-lg font-semibold mb-2'>
									No daily logs yet
								</h3>
								<p className='text-muted-foreground mb-4'>
									Start tracking daily observations and environmental data.
								</p>
								<p className='text-muted-foreground'>
									Navigate to individual stage detail pages to add daily logs.
								</p>
							</CardContent>
						</Card>
					) : (
						<Card>
							<CardContent className='p-0'>
								<Table>
									<TableHeader>
										<TableRow>
											<TableHead>Date</TableHead>
											<TableHead>Environment</TableHead>
											<TableHead>Plant Count & Variance</TableHead>
											<TableHead>Logged By</TableHead>
											<TableHead>Actions</TableHead>
										</TableRow>
									</TableHeader>
									<TableBody>
										{dailyLogs.map((log) => (
											<TableRow key={log.id}>
												<TableCell className='font-medium'>
													{new Date(log.date).toLocaleDateString()}
												</TableCell>
												<TableCell>
													<div className='space-y-1'>
														<div className='flex items-center gap-2'>
															<Thermometer className='h-3 w-3' />
															<span className='text-sm'>
																{log.temperature ? `${log.temperature}°C` : "-"}
															</span>
														</div>
														<div className='flex items-center gap-2'>
															<Droplet className='h-3 w-3' />
															<span className='text-sm'>
																{log.humidity ? `${log.humidity}%` : "-"}
															</span>
														</div>
													</div>
												</TableCell>
												<TableCell>
													<div className='space-y-1'>
														<div className='flex items-center gap-2'>
															<span className='text-sm font-medium'>
																{log.plant_count
																	? log.plant_count.toLocaleString()
																	: "-"}
															</span>
															{log.plant_variance !== null &&
																log.plant_variance !== 0 && (
																	<Badge
																		variant={
																			log.plant_variance < 0
																				? "destructive"
																				: "secondary"
																		}
																		className='text-xs'>
																		{log.plant_variance > 0 ? "+" : ""}
																		{log.plant_variance}
																		{log.plant_variance_percentage
																			? ` (${log.plant_variance_percentage}%)`
																			: ""}
																	</Badge>
																)}
														</div>
														{log.previous_plant_count && (
															<span className='text-xs text-muted-foreground'>
																Previous: {log.previous_plant_count}
															</span>
														)}
													</div>
												</TableCell>
												<TableCell>
													{log.profiles?.full_name || "Unknown"}
												</TableCell>
												<TableCell>
													<Button
														variant='ghost'
														size='sm'
														onClick={() => setViewingLog(log)}>
														View
													</Button>
												</TableCell>
											</TableRow>
										))}
									</TableBody>
								</Table>
							</CardContent>
						</Card>
					)}
				</TabsContent>

				<TabsContent value='deviations' className='space-y-4'>
					<BatchDeviations batchId={batchId!} />
				</TabsContent>

				<TabsContent value='photos' className='space-y-4'>
					<Card>
						<CardHeader>
							<CardTitle className='flex items-center'>
								<FileText className='mr-2 h-5 w-5' />
								Batch Photos
							</CardTitle>
							<CardDescription>
								Photos and visual documentation for this batch
							</CardDescription>
						</CardHeader>
						<CardContent className='text-center py-8'>
							<FileText className='mx-auto h-12 w-12 text-muted-foreground mb-4' />
							<p className='text-muted-foreground'>No photos uploaded yet</p>
						</CardContent>
					</Card>
				</TabsContent>

				<TabsContent value='qms' className='space-y-4'>
					<Card>
						<CardHeader>
							<CardTitle className='flex items-center'>
								<ClipboardCheck className='mr-2 h-5 w-5' />
								Quality Management Records
							</CardTitle>
							<CardDescription>
								Quality checks and management records for this batch
							</CardDescription>
						</CardHeader>
						<CardContent className='text-center py-8'>
							<ClipboardCheck className='mx-auto h-12 w-12 text-muted-foreground mb-4' />
							<p className='text-muted-foreground'>No QMS records yet</p>
						</CardContent>
					</Card>
				</TabsContent>
			</Tabs>
		</div>
	);
};

export default BatchDetail;

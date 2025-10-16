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
	Archive,
} from "lucide-react";
import apiCaller from "@/lib/api-caller";
import { API_ROUTES } from "@/constants/api-routes";
import { useToast } from "@/hooks/use-toast";
import {
	Breadcrumb,
	BreadcrumbItem,
	BreadcrumbLink,
	BreadcrumbList,
	BreadcrumbPage,
	BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";

interface GrowthCycle {
	id: string;
	name: string;
	facility_location: string;
	start_date: string;
	end_date: string | null;
	status: string;
	created_at: string;
	updated_at: string;
	notes?: string | null;
	// Backend response structure for strain relationships
	strains_details?: {
		id: string;
		name: string;
		is_primary: boolean;
	}[];
}

interface Batch {
	id: string;
	name: string;
	strain: string;
	plant_count: number;
	current_stage: string;
	status: string;
	progress: number;
	room: string;
	start_date: string;
	updated_at: string;
}

const CycleDetail = () => {
	const { cycleId } = useParams<{ cycleId: string }>();
	const navigate = useNavigate();
	const { toast } = useToast();

	const [cycle, setCycle] = useState<GrowthCycle | null>(null);
	const [batches, setBatches] = useState<Batch[]>([]);
	const [loading, setLoading] = useState(true);
	const [activeTab, setActiveTab] = useState("overview");

	useEffect(() => {
		if (cycleId) {
			fetchCycleDetails();
			fetchCycleBatches();
		}
	}, [cycleId]);

	const fetchCycleDetails = async () => {
		try {
			const response = await apiCaller(
				API_ROUTES.ERP.GROWTH_CYCLES.DETAILS(cycleId!),
				"GET"
			);
			setCycle(response.data.data);
		} catch (error: any) {
			console.error("Error fetching cycle details:", error);
			const errorMessage =
				error.response?.data?.error ||
				error.response?.data?.message ||
				error.message ||
				"Failed to fetch cycle details. Please try again.";
			toast({
				title: "Error",
				description: errorMessage,
				variant: "destructive",
			});
		} finally {
			setLoading(false);
		}
	};

	const fetchCycleBatches = async () => {
		try {
			// TODO: Implement batches API when available
			// For now, we'll set empty array until batches API is integrated
			setBatches([]);
		} catch (error: any) {
			console.error("Error fetching cycle batches:", error);
			const errorMessage =
				error.response?.data?.error ||
				error.response?.data?.message ||
				error.message ||
				"Failed to fetch cycle batches. Please try again.";
			toast({
				title: "Error",
				description: errorMessage,
				variant: "destructive",
			});
		}
	};

	const getStatusBadgeColor = (status: string) => {
		switch (status) {
			case "active":
				return "bg-green-100 text-green-800";
			case "planning":
				return "bg-blue-100 text-blue-800";
			case "completed":
				return "bg-gray-100 text-gray-800";
			case "closed":
				return "bg-red-100 text-red-800";
			default:
				return "bg-gray-100 text-gray-800";
		}
	};

	const getStageBadgeColor = (stage: string) => {
		switch (stage) {
			case "cloning":
				return "bg-blue-100 text-blue-800";
			case "vegetation":
				return "bg-green-100 text-green-800";
			case "flowering":
				return "bg-purple-100 text-purple-800";
			case "harvest":
				return "bg-orange-100 text-orange-800";
			case "curing":
				return "bg-yellow-100 text-yellow-800";
			case "packaging":
				return "bg-gray-100 text-gray-800";
			default:
				return "bg-gray-100 text-gray-800";
		}
	};

	const handleAddBatch = () => {
		navigate("/batches", {
			state: {
				selectedCycle: cycleId,
				cycleName: cycle?.name,
			},
		});
	};

	const handleEditCycle = () => {
		// This will be implemented when we add the edit functionality
		toast({
			title: "Feature Coming Soon",
			description: "Edit functionality will be available soon.",
		});
	};

	if (loading) {
		return (
			<div className='space-y-6'>
				<div className='text-center py-4'>
					<p className='text-muted-foreground'>Loading cycle details...</p>
				</div>
			</div>
		);
	}

	if (!cycle) {
		return (
			<div className='space-y-6'>
				<div className='text-center py-4'>
					<p className='text-muted-foreground'>Cycle not found</p>
					<Button
						variant='outline'
						onClick={() => navigate("/growth-cycles")}
						className='mt-4'>
						<ArrowLeft className='mr-2 h-4 w-4' />
						Back to Growth Cycles
					</Button>
				</div>
			</div>
		);
	}

	const primaryStrain = cycle.strains_details?.find(
		(strain) => strain.is_primary
	);
	const allStrains = cycle.strains_details?.map((strain) => strain.name) || [];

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
						<BreadcrumbPage>{cycle.name}</BreadcrumbPage>
					</BreadcrumbItem>
				</BreadcrumbList>
			</Breadcrumb>

			{/* Header */}
			<div className='flex items-center justify-between'>
				<div className='flex items-center space-x-4'>
					<Button
						variant='outline'
						size='sm'
						onClick={() => navigate("/growth-cycles")}>
						<ArrowLeft className='mr-2 h-4 w-4' />
						Back
					</Button>
					<div>
						<h1 className='text-3xl font-bold text-foreground'>{cycle.name}</h1>
						<div className='flex items-center space-x-4 mt-2'>
							<Badge className={getStatusBadgeColor(cycle.status)}>
								{cycle.status}
							</Badge>
							<span className='text-muted-foreground flex items-center'>
								<MapPin className='mr-1 h-4 w-4' />
								{cycle.facility_location}
							</span>
							<span className='text-muted-foreground flex items-center'>
								<Calendar className='mr-1 h-4 w-4' />
								Started {new Date(cycle.start_date).toLocaleDateString()}
							</span>
						</div>
					</div>
				</div>
				<div className='flex space-x-2'>
					<Button variant='outline' onClick={handleEditCycle}>
						<Edit className='mr-2 h-4 w-4' />
						Edit Cycle
					</Button>
					<Button onClick={handleAddBatch}>
						<Plus className='mr-2 h-4 w-4' />
						Add Batch
					</Button>
				</div>
			</div>

			{/* Tabs */}
			<Tabs value={activeTab} onValueChange={setActiveTab}>
				<TabsList className='grid w-full grid-cols-4'>
					<TabsTrigger value='overview'>Overview</TabsTrigger>
					<TabsTrigger value='batches'>Batches ({batches.length})</TabsTrigger>
					<TabsTrigger value='compliance'>Compliance</TabsTrigger>
					<TabsTrigger value='qms'>QMS Records</TabsTrigger>
				</TabsList>

				<TabsContent value='overview' className='space-y-6'>
					<div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
						{/* Cycle Information */}
						<Card>
							<CardHeader>
								<CardTitle className='flex items-center'>
									<Sprout className='mr-2 h-5 w-5' />
									Cycle Information
								</CardTitle>
							</CardHeader>
							<CardContent className='space-y-4'>
								<div>
									<Label className='text-sm font-medium text-muted-foreground'>
										Facility
									</Label>
									<p className='text-foreground'>{cycle.facility_location}</p>
								</div>
								<div>
									<Label className='text-sm font-medium text-muted-foreground'>
										Start Date
									</Label>
									<p className='text-foreground'>
										{new Date(cycle.start_date).toLocaleDateString()}
									</p>
								</div>
								<div>
									<Label className='text-sm font-medium text-muted-foreground'>
										Expected End Date
									</Label>
									<p className='text-foreground'>
										{cycle.end_date
											? new Date(cycle.end_date).toLocaleDateString()
											: "Not set"}
									</p>
								</div>
								<div>
									<Label className='text-sm font-medium text-muted-foreground'>
										Status
									</Label>
									<div className='mt-1'>
										<Badge className={getStatusBadgeColor(cycle.status)}>
											{cycle.status}
										</Badge>
									</div>
								</div>
							</CardContent>
						</Card>

						{/* Strains */}
						<Card>
							<CardHeader>
								<CardTitle>Strains</CardTitle>
								<CardDescription>
									{allStrains.length} strain{allStrains.length > 1 ? "s" : ""}{" "}
									in this cycle
								</CardDescription>
							</CardHeader>
							<CardContent className='space-y-3'>
								{primaryStrain && (
									<div>
										<Label className='text-sm font-medium text-muted-foreground'>
											Primary Strain
										</Label>
										<div className='mt-1'>
											<Badge variant='default'>{primaryStrain.name}</Badge>
										</div>
									</div>
								)}
								<div>
									<Label className='text-sm font-medium text-muted-foreground'>
										All Strains
									</Label>
									<div className='flex flex-wrap gap-2 mt-1'>
										{allStrains.map((strainName, index) => (
											<Badge
												key={index}
												variant={
													strainName === primaryStrain?.name
														? "default"
														: "secondary"
												}>
												{strainName}
												{strainName === primaryStrain?.name && (
													<span className='ml-1 text-xs opacity-75'>
														(Primary)
													</span>
												)}
											</Badge>
										))}
									</div>
								</div>
							</CardContent>
						</Card>
					</div>
				</TabsContent>

				<TabsContent value='batches' className='space-y-4'>
					<div className='flex justify-between items-center'>
						<div>
							<h3 className='text-lg font-semibold'>Batches in this Cycle</h3>
							<p className='text-muted-foreground'>
								{batches.length} total batches
							</p>
						</div>
						<Button onClick={handleAddBatch}>
							<Plus className='mr-2 h-4 w-4' />
							Add Batch
						</Button>
					</div>

					{batches.length === 0 ? (
						<Card>
							<CardContent className='text-center py-8'>
								<Sprout className='mx-auto h-12 w-12 text-muted-foreground mb-4' />
								<h3 className='text-lg font-semibold mb-2'>No batches yet</h3>
								<p className='text-muted-foreground mb-4'>
									Start by creating your first batch for this growth cycle.
								</p>
								<Button onClick={handleAddBatch}>
									<Plus className='mr-2 h-4 w-4' />
									Add First Batch
								</Button>
							</CardContent>
						</Card>
					) : (
						<Card>
							<CardContent className='p-0'>
								<Table>
									<TableHeader>
										<TableRow>
											<TableHead>Batch Name</TableHead>
											<TableHead>Strain</TableHead>
											<TableHead>Room</TableHead>
											<TableHead>Plant Count</TableHead>
											<TableHead>Current Stage</TableHead>
											<TableHead>Progress</TableHead>
											<TableHead>Status</TableHead>
											<TableHead>Last Updated</TableHead>
										</TableRow>
									</TableHeader>
									<TableBody>
										{batches.map((batch) => (
											<TableRow key={batch.id}>
												<TableCell className='font-medium'>
													<button
														onClick={() => navigate(`/batches/${batch.id}`)}
														className='text-primary hover:underline'>
														{batch.name}
													</button>
												</TableCell>
												<TableCell>{batch.strain}</TableCell>
												<TableCell>{batch.room}</TableCell>
												<TableCell>{batch.plant_count}</TableCell>
												<TableCell>
													<Badge
														className={getStageBadgeColor(batch.current_stage)}>
														{batch.current_stage}
													</Badge>
												</TableCell>
												<TableCell>{batch.progress}%</TableCell>
												<TableCell>
													<Badge
														variant={
															batch.status === "active"
																? "default"
																: "secondary"
														}>
														{batch.status}
													</Badge>
												</TableCell>
												<TableCell className='text-muted-foreground'>
													{new Date(batch.updated_at).toLocaleDateString()}
												</TableCell>
											</TableRow>
										))}
									</TableBody>
								</Table>
							</CardContent>
						</Card>
					)}
				</TabsContent>

				<TabsContent value='compliance' className='space-y-4'>
					<Card>
						<CardHeader>
							<CardTitle className='flex items-center'>
								<FileText className='mr-2 h-5 w-5' />
								Compliance Documents
							</CardTitle>
							<CardDescription>
								Cycle-level compliance documents and records
							</CardDescription>
						</CardHeader>
						<CardContent className='text-center py-8'>
							<FileText className='mx-auto h-12 w-12 text-muted-foreground mb-4' />
							<p className='text-muted-foreground'>
								No compliance documents yet
							</p>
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
								Quality checks and management records for this cycle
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

// Helper component for labels
const Label = ({
	className,
	children,
	...props
}: React.LabelHTMLAttributes<HTMLLabelElement>) => (
	<label className={`text-sm font-medium ${className}`} {...props}>
		{children}
	</label>
);

export default CycleDetail;

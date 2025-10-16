import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@/components/ui/table";
import {
	Plus,
	Search,
	Package,
	ArrowRight,
	MoreHorizontal,
	Leaf,
	Calendar,
	Settings,
	Activity,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import apiCaller from "@/lib/api-caller";
import { API_ROUTES } from "@/constants/api-routes";
import { useToast } from "@/hooks/use-toast";
import { BatchEnvironmentalStats } from "@/components/BatchEnvironmentalStats";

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
	// Strain relationship
	strains?: {
		id: string;
		name: string;
	} | null;
}

interface GrowthCycle {
	id: string;
	name: string;
	facility_location: string;
	status: string;
	strains_details?: {
		id: string;
		name: string;
		is_primary: boolean;
	}[];
}

const Batches = () => {
	const location = useLocation();
	const navigate = useNavigate();
	const [batches, setBatches] = useState<Batch[]>([]);
	const [growthCycles, setGrowthCycles] = useState<GrowthCycle[]>([]);
	const [loading, setLoading] = useState(true);
	const [searchTerm, setSearchTerm] = useState("");
	const [createDialogOpen, setCreateDialogOpen] = useState(false);
	const [selectedCycleStrains, setSelectedCycleStrains] = useState<any[]>([]);
	const [batchData, setBatchData] = useState({
		name: "",
		strain_id: "",
		room: "Room A",
		plant_count: 100,
		cycle_id: "",
		start_date: new Date().toISOString().split("T")[0],
		expected_harvest_date: "",
	});

	const { profile } = useAuth();
	const { toast } = useToast();

	useEffect(() => {
		fetchBatches();
		fetchGrowthCycles();
	}, []);

	useEffect(() => {
		// Pre-select cycle if coming from cycle detail page
		const state = location.state as {
			selectedCycle?: string;
			cycleName?: string;
		} | null;
		if (state?.selectedCycle) {
			setBatchData((prev) => ({ ...prev, cycle_id: state.selectedCycle }));
			// Update strains when cycle is pre-selected
			handleCycleChange(state.selectedCycle);
		}
	}, [location.state]);

	// Handle cycle selection change
	const handleCycleChange = (cycleId: string) => {
		const selectedCycle = growthCycles.find((cycle) => cycle.id === cycleId);
		if (selectedCycle?.strains_details) {
			setSelectedCycleStrains(selectedCycle.strains_details);
		} else {
			setSelectedCycleStrains([]);
		}
		// Reset strain selection when cycle changes
		setBatchData((prev) => ({ ...prev, strain_id: "" }));
	};

	const fetchBatches = async () => {
		try {
			const response = await apiCaller(API_ROUTES.ERP.BATCHES.LIST, "GET");
			const batchesData =
				response.data.data?.batches || response.data.data || [];
			setBatches(batchesData);
		} catch (error: any) {
			console.error("Error fetching batches:", error);
			const errorMessage =
				error.response?.data?.error ||
				error.response?.data?.message ||
				error.message ||
				"Failed to fetch batches. Please try again.";
			toast({
				title: "Error",
				description: errorMessage,
				variant: "destructive",
			});
		} finally {
			setLoading(false);
		}
	};

	const fetchGrowthCycles = async () => {
		try {
			const response = await apiCaller(
				API_ROUTES.ERP.GROWTH_CYCLES.LIST,
				"GET"
			);
			const cyclesData = response.data.data?.items || response.data.data || [];
			// Filter for active and planning cycles
			const filteredCycles = cyclesData.filter((cycle: any) =>
				["active", "planning"].includes(cycle.status)
			);
			setGrowthCycles(filteredCycles);
		} catch (error: any) {
			console.error("Error fetching growth cycles:", error);
			const errorMessage =
				error.response?.data?.error ||
				error.response?.data?.message ||
				error.message ||
				"Failed to fetch growth cycles. Please try again.";
			toast({
				title: "Error",
				description: errorMessage,
				variant: "destructive",
			});
		}
	};

	const handleCreateBatch = async (e: React.FormEvent) => {
		e.preventDefault();

		if (!batchData.strain_id) {
			toast({
				title: "Error",
				description: "Please select a strain for the batch.",
				variant: "destructive",
			});
			return;
		}

		try {
			// Get strain name from selected cycle strains
			const selectedStrain = selectedCycleStrains.find(
				(strain) => strain.id === batchData.strain_id
			);
			const strainName = selectedStrain?.name || "Unknown Strain";

			const response = await apiCaller(API_ROUTES.ERP.BATCHES.CREATE, "POST", {
				name: batchData.name,
				// strain: strainName, // Backend expects strain name
				strain_id: batchData.strain_id,
				room: batchData.room,
				plant_count: batchData.plant_count,
				cycle_id: batchData.cycle_id,
				start_date: batchData.start_date,
				expected_harvest_date: batchData.expected_harvest_date || "", // Backend expects string, not null
				current_stage: "cloning",
				status: "active",
				progress: 0,
			});

			toast({
				title: "Batch Created",
				description: `Batch "${batchData.name}" has been created successfully.`,
			});

			setCreateDialogOpen(false);
			setBatchData({
				name: "",
				strain_id: "",
				room: "Room A",
				plant_count: 100,
				cycle_id: "",
				start_date: new Date().toISOString().split("T")[0],
				expected_harvest_date: "",
			});
			setSelectedCycleStrains([]);
			fetchBatches();
		} catch (error: any) {
			console.error("Error creating batch:", error);

			// Handle validation errors with details
			if (
				error.response?.data?.details &&
				Array.isArray(error.response.data.details)
			) {
				const validationErrors = error.response.data.details
					.map((detail: any) => `${detail.field}: ${detail.message}`)
					.join(", ");
				toast({
					title: "Validation Error",
					description: validationErrors,
					variant: "destructive",
				});
			} else {
				const errorMessage =
					error.response?.data?.error ||
					error.response?.data?.message ||
					error.message ||
					"Failed to create batch. Please try again.";
				toast({
					title: "Error",
					description: errorMessage,
					variant: "destructive",
				});
			}
		}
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

	const getStrainName = (batch: Batch) => {
		// Backend response has strain name directly in the 'strain' field
		return batch.strain || "Unknown";
	};

	const filteredBatches = batches.filter((batch) => {
		const strainName = getStrainName(batch);
		return (
			batch.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
			strainName.toLowerCase().includes(searchTerm.toLowerCase()) ||
			batch.room.toLowerCase().includes(searchTerm.toLowerCase())
		);
	});

	return (
		<div className="space-y-6">
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold text-foreground">Batches</h1>
					<p className="text-muted-foreground">
						Manage cultivation batches and track progress
					</p>
				</div>

				<div className="flex gap-2">
					<Button variant="outline" onClick={() => navigate("/batches/stages")}>
						<Settings className="mr-2 h-4 w-4" />
						Manage Stages
					</Button>

					<Dialog
						open={createDialogOpen}
						onOpenChange={(open) => {
							setCreateDialogOpen(open);
							if (!open) {
								// Reset form and strains when dialog is closed
								setBatchData({
									name: "",
									strain_id: "",
									room: "Room A",
									plant_count: 100,
									cycle_id: "",
									start_date: new Date().toISOString().split("T")[0],
									expected_harvest_date: "",
								});
								setSelectedCycleStrains([]);
							}
						}}>
						<DialogTrigger asChild>
							<Button>
								<Plus className="mr-2 h-4 w-4" />
								New Batch
							</Button>
						</DialogTrigger>
						<DialogContent className="sm:max-w-[425px]">
							<DialogHeader>
								<DialogTitle>Create New Batch</DialogTitle>
								<DialogDescription>
									Add a new batch to a growth cycle.
								</DialogDescription>
							</DialogHeader>
							<form onSubmit={handleCreateBatch} className="space-y-4">
								<div className="space-y-2">
									<Label htmlFor="name">Batch Name</Label>
									<Input
										id="name"
										placeholder="e.g., B-2025-001"
										value={batchData.name}
										onChange={(e) =>
											setBatchData({ ...batchData, name: e.target.value })
										}
										required
									/>
								</div>
								<div className="space-y-2">
									<Label htmlFor="cycle">Growth Cycle</Label>
									<Select
										value={batchData.cycle_id}
										onValueChange={(value) => {
											setBatchData({ ...batchData, cycle_id: value });
											handleCycleChange(value);
										}}>
										<SelectTrigger>
											<SelectValue placeholder="Select growth cycle" />
										</SelectTrigger>
										<SelectContent>
											{growthCycles.map((cycle) => (
												<SelectItem key={cycle.id} value={cycle.id}>
													{cycle.name}
												</SelectItem>
											))}
										</SelectContent>
									</Select>
								</div>
								<div className="space-y-2">
									<Label htmlFor="strain">Strain</Label>
									<Select
										value={batchData.strain_id}
										onValueChange={(value) =>
											setBatchData({ ...batchData, strain_id: value })
										}
										disabled={
											!batchData.cycle_id || selectedCycleStrains.length === 0
										}>
										<SelectTrigger>
											<SelectValue
												placeholder={
													!batchData.cycle_id
														? "Select a growth cycle first"
														: selectedCycleStrains.length === 0
														? "No strains available for this cycle"
														: "Select strain..."
												}
											/>
										</SelectTrigger>
										<SelectContent>
											{selectedCycleStrains.map((strain) => (
												<SelectItem key={strain.id} value={strain.id}>
													{strain.name}
													{strain.is_primary && " (Primary)"}
												</SelectItem>
											))}
										</SelectContent>
									</Select>
									{/* Commented out the add strain button as requested */}
									{/* <Button variant="outline" size="sm" className="mt-2">
										<Plus className="mr-2 h-4 w-4" />
										Add New Strain
									</Button> */}
								</div>
								<div className="grid grid-cols-2 gap-4">
									<div className="space-y-2">
										<Label htmlFor="room">Room</Label>
										<Select
											value={batchData.room}
											onValueChange={(value) =>
												setBatchData({ ...batchData, room: value })
											}>
											<SelectTrigger>
												<SelectValue placeholder="Select room" />
											</SelectTrigger>
											<SelectContent>
												<SelectItem value="Room A">Room A</SelectItem>
												<SelectItem value="Room B">Room B</SelectItem>
												<SelectItem value="Room C">Room C</SelectItem>
												<SelectItem value="Greenhouse 1">
													Greenhouse 1
												</SelectItem>
												<SelectItem value="Greenhouse 2">
													Greenhouse 2
												</SelectItem>
											</SelectContent>
										</Select>
									</div>
									<div className="space-y-2">
										<Label htmlFor="plant_count">Plant Count</Label>
										<Input
											id="plant_count"
											type="number"
											min="1"
											value={batchData.plant_count}
											onChange={(e) =>
												setBatchData({
													...batchData,
													plant_count: parseInt(e.target.value) || 0,
												})
											}
											required
										/>
									</div>
								</div>
								<div className="grid grid-cols-2 gap-4">
									<div className="space-y-2">
										<Label htmlFor="start_date">Start Date</Label>
										<Input
											id="start_date"
											type="date"
											value={batchData.start_date}
											onChange={(e) =>
												setBatchData({
													...batchData,
													start_date: e.target.value,
												})
											}
											required
										/>
									</div>
									<div className="space-y-2">
										<Label htmlFor="expected_harvest_date">
											Expected Harvest
										</Label>
										<Input
											id="expected_harvest_date"
											type="date"
											value={batchData.expected_harvest_date}
											onChange={(e) =>
												setBatchData({
													...batchData,
													expected_harvest_date: e.target.value,
												})
											}
										/>
									</div>
								</div>
								<Button type="submit" className="w-full">
									<Package className="mr-2 h-4 w-4" />
									Create Batch
								</Button>
							</form>
						</DialogContent>
					</Dialog>
				</div>
			</div>

			{/* Stats Cards */}
			<div className="grid grid-cols-1 md:grid-cols-4 gap-4">
				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium text-muted-foreground">
							Active Batches
						</CardTitle>
						<Package className="h-4 w-4 text-primary" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-foreground">
							{batches.filter((b) => b.status === "active").length}
						</div>
					</CardContent>
				</Card>
				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium text-muted-foreground">
							In Flowering
						</CardTitle>
						<Leaf className="h-4 w-4 text-purple-500" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-foreground">
							{batches.filter((b) => b.current_stage === "flowering").length}
						</div>
					</CardContent>
				</Card>
				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium text-muted-foreground">
							Ready for Harvest
						</CardTitle>
						<Calendar className="h-4 w-4 text-orange-500" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-foreground">
							{batches.filter((b) => b.current_stage === "harvest").length}
						</div>
					</CardContent>
				</Card>
				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium text-muted-foreground">
							Total Plants
						</CardTitle>
						<MoreHorizontal className="h-4 w-4 text-muted-foreground" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-foreground">
							{batches.reduce((sum, batch) => sum + batch.plant_count, 0)}
						</div>
					</CardContent>
				</Card>
			</div>

			<Card>
				<CardHeader>
					<div className="flex items-center justify-between">
						<div>
							<CardTitle>Cultivation Batches</CardTitle>
							<CardDescription>{batches.length} total batches</CardDescription>
						</div>
						<div className="relative w-64">
							<Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
							<Input
								placeholder="Search batches..."
								value={searchTerm}
								onChange={(e) => setSearchTerm(e.target.value)}
								className="pl-8"
							/>
						</div>
					</div>
				</CardHeader>
				<CardContent>
					{loading ? (
						<div className="text-center py-4">
							<p className="text-muted-foreground">Loading batches...</p>
						</div>
					) : (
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
									<TableHead className="w-[50px]"></TableHead>
								</TableRow>
							</TableHeader>
							<TableBody>
								{filteredBatches.map((batch) => (
									<TableRow key={batch.id}>
										<TableCell className="font-medium">
											<button
												onClick={() => navigate(`/batches/${batch.id}`)}
												className="text-primary hover:underline">
												{batch.name}
											</button>
										</TableCell>
										<TableCell>{getStrainName(batch)}</TableCell>
										<TableCell className="text-muted-foreground">
											{batch.room}
										</TableCell>
										<TableCell className="text-muted-foreground">
											{batch.plant_count.toLocaleString()}
										</TableCell>
										<TableCell>
											<Badge
												className={getStageBadgeColor(batch.current_stage)}>
												{batch.current_stage}
											</Badge>
										</TableCell>
										<TableCell>
											<div className="flex items-center gap-2">
												<Progress value={batch.progress} className="w-16" />
												<span className="text-sm text-muted-foreground">
													{batch.progress}%
												</span>
											</div>
										</TableCell>
										<TableCell>
											<Badge className={getStatusBadgeColor(batch.status)}>
												{batch.status}
											</Badge>
										</TableCell>
										<TableCell>
											<Button
												variant="ghost"
												size="sm"
												onClick={() => navigate(`/batches/${batch.id}`)}>
												<ArrowRight className="h-4 w-4" />
											</Button>
										</TableCell>
									</TableRow>
								))}
							</TableBody>
						</Table>
					)}
				</CardContent>
			</Card>
		</div>
	);
};

export default Batches;

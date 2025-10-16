import React, { useState, useEffect } from "react";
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
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
	DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
} from "@/components/ui/alert-dialog";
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
	Sprout,
	Calendar,
	Target,
	MoreHorizontal,
	Eye,
	Edit,
	Trash2,
	Archive,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import apiCaller from "@/lib/api-caller";
import { API_ROUTES } from "@/constants/api-routes";
import { useToast } from "@/hooks/use-toast";
import { useNavigate } from "react-router-dom";
import { StrainMultiSelect } from "@/components/StrainMultiSelect";

interface GrowthCycle {
	id: string;
	name: string;
	facility_location: string;
	start_date: string;
	end_date: string | null;
	status: string;
	strains: string[];
	created_by: string;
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

const GrowthCycles = () => {
	const [cycles, setCycles] = useState<GrowthCycle[]>([]);
	const [loading, setLoading] = useState(true);
	const [searchTerm, setSearchTerm] = useState("");
	const [createDialogOpen, setCreateDialogOpen] = useState(false);
	const [cycleData, setCycleData] = useState({
		name: "",
		facility: "Cape Town Facility",
		start_date: new Date().toISOString().split("T")[0],
		expected_end_date: "",
	});
	const [selectedStrains, setSelectedStrains] = useState<string[]>([]);
	const [primaryStrain, setPrimaryStrain] = useState<string | null>(null);
	const [editDialogOpen, setEditDialogOpen] = useState(false);
	const [editingCycle, setEditingCycle] = useState<GrowthCycle | null>(null);
	const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
	const [cycleToDelete, setCycleToDelete] = useState<GrowthCycle | null>(null);

	const { profile } = useAuth();
	const { toast } = useToast();
	const navigate = useNavigate();

	useEffect(() => {
		fetchCycles();
	}, []);

	const fetchCycles = async () => {
		try {
			const response = await apiCaller(
				API_ROUTES.ERP.GROWTH_CYCLES.LIST,
				"GET"
			);
			// Handle both paginated and direct array responses
			const cyclesData = response.data.data?.items || response.data.data || [];
			setCycles(cyclesData);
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
		} finally {
			setLoading(false);
		}
	};

	const handleCreateCycle = async (e: React.FormEvent) => {
		e.preventDefault();
		if (selectedStrains.length === 0) {
			toast({
				title: "Error",
				description: "Please select at least one strain for the growth cycle.",
				variant: "destructive",
			});
			return;
		}

		try {
			// Create the growth cycle with strain relationships
			const response = await apiCaller(
				API_ROUTES.ERP.GROWTH_CYCLES.CREATE,
				"POST",
				{
					name: cycleData.name,
					facility_location: cycleData.facility,
					start_date: cycleData.start_date,
					end_date: cycleData.expected_end_date || null,
					status: "planning",
					strains: selectedStrains.map((strainId) => ({
						strain_id: strainId,
						is_primary: strainId === primaryStrain,
					})) as any,
				}
			);

			toast({
				title: "Growth Cycle Created",
				description: `Growth cycle "${cycleData.name}" has been created with ${
					selectedStrains.length
				} strain${selectedStrains.length > 1 ? "s" : ""}.`,
			});

			setCreateDialogOpen(false);
			setCycleData({
				name: "",
				facility: "Cape Town Facility",
				start_date: new Date().toISOString().split("T")[0],
				expected_end_date: "",
			});
			setSelectedStrains([]);
			setPrimaryStrain(null);
			fetchCycles();

			// Navigate to batches page to add batches to the new cycle
			navigate("/batches");
		} catch (error: any) {
			console.error("Error creating growth cycle:", error);
			const errorMessage =
				error.response?.data?.error ||
				error.response?.data?.message ||
				error.message ||
				"Failed to create growth cycle. Please try again.";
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

	const getStrainNames = (cycle: GrowthCycle) => {
		if (cycle.strains_details && cycle.strains_details.length > 0) {
			return cycle.strains_details.map((strain) => strain.name);
		}
		return cycle.strains || [];
	};

	const handleViewCycle = (cycle: GrowthCycle) => {
		navigate(`/cycles/${cycle.id}`);
	};

	const handleEditCycle = (cycle: GrowthCycle) => {
		setEditingCycle(cycle);
		setCycleData({
			name: cycle.name,
			facility: cycle.facility_location,
			start_date: cycle.start_date,
			expected_end_date: cycle.end_date || "",
		});
		if (cycle.strains_details) {
			const strainIds = cycle.strains_details.map((strain) => strain.id);
			const primary =
				cycle.strains_details.find((strain) => strain.is_primary)?.id || null;
			setSelectedStrains(strainIds);
			setPrimaryStrain(primary);
		}
		setEditDialogOpen(true);
	};

	const handleAddBatches = (cycle: GrowthCycle) => {
		navigate("/batches", {
			state: {
				selectedCycle: cycle.id,
				cycleName: cycle.name,
			},
		});
	};

	const handleDeleteCycle = (cycle: GrowthCycle) => {
		setCycleToDelete(cycle);
		setDeleteDialogOpen(true);
	};

	const confirmDelete = async () => {
		if (!cycleToDelete) return;

		try {
			await apiCaller(
				API_ROUTES.ERP.GROWTH_CYCLES.DELETE(cycleToDelete.id),
				"DELETE"
			);

			toast({
				title: "Cycle Deleted",
				description: `Growth cycle "${cycleToDelete.name}" has been deleted successfully.`,
			});

			fetchCycles();
			setDeleteDialogOpen(false);
			setCycleToDelete(null);
		} catch (error: any) {
			console.error("Error deleting cycle:", error);
			const errorMessage =
				error.response?.data?.error ||
				error.response?.data?.message ||
				error.message ||
				"Failed to delete growth cycle. Please try again.";
			toast({
				title: "Error",
				description: errorMessage,
				variant: "destructive",
			});
		}
	};

	const handleUpdateCycle = async (e: React.FormEvent) => {
		e.preventDefault();
		if (!editingCycle || selectedStrains.length === 0) return;

		try {
			// Update the growth cycle with strain relationships
			await apiCaller(
				API_ROUTES.ERP.GROWTH_CYCLES.UPDATE(editingCycle.id),
				"PUT",
				{
					name: cycleData.name,
					facility_location: cycleData.facility,
					start_date: cycleData.start_date,
					end_date: cycleData.expected_end_date || null,
					strains: selectedStrains.map((strainId) => ({
						strain_id: strainId,
						is_primary: strainId === primaryStrain,
					})) as any,
				}
			);

			toast({
				title: "Cycle Updated",
				description: `Growth cycle "${cycleData.name}" has been updated successfully.`,
			});

			setEditDialogOpen(false);
			setEditingCycle(null);
			setCycleData({
				name: "",
				facility: "Cape Town Facility",
				start_date: new Date().toISOString().split("T")[0],
				expected_end_date: "",
			});
			setSelectedStrains([]);
			setPrimaryStrain(null);
			fetchCycles();
		} catch (error: any) {
			console.error("Error updating growth cycle:", error);
			const errorMessage =
				error.response?.data?.error ||
				error.response?.data?.message ||
				error.message ||
				"Failed to update growth cycle. Please try again.";
			toast({
				title: "Error",
				description: errorMessage,
				variant: "destructive",
			});
		}
	};

	const filteredCycles = cycles.filter((cycle) => {
		const strainNames = getStrainNames(cycle);
		return (
			cycle.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
			strainNames.join(" ").toLowerCase().includes(searchTerm.toLowerCase()) ||
			cycle.facility_location.toLowerCase().includes(searchTerm.toLowerCase())
		);
	});

	return (
		<div className='space-y-6'>
			<div className='flex items-center justify-between'>
				<div>
					<h1 className='text-3xl font-bold text-foreground'>Growth Cycles</h1>
					<p className='text-muted-foreground'>
						Manage cultivation cycles and overall operations
					</p>
				</div>

				<Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
					<DialogTrigger asChild>
						<Button>
							<Plus className='mr-2 h-4 w-4' />
							New Growth Cycle
						</Button>
					</DialogTrigger>
					<DialogContent className='sm:max-w-[425px]'>
						<DialogHeader>
							<DialogTitle>Create New Growth Cycle</DialogTitle>
							<DialogDescription>
								Start a new cultivation cycle for your facility.
							</DialogDescription>
						</DialogHeader>
						<form onSubmit={handleCreateCycle} className='space-y-4'>
							<div className='space-y-2'>
								<Label htmlFor='name'>Cycle Name</Label>
								<Input
									id='name'
									placeholder='e.g., OG Kush - January 2025'
									value={cycleData.name}
									onChange={(e) =>
										setCycleData({ ...cycleData, name: e.target.value })
									}
									required
								/>
							</div>
							<div className='space-y-2'>
								<Label>Strains</Label>
								<StrainMultiSelect
									selectedStrains={selectedStrains}
									onStrainsChange={setSelectedStrains}
									primaryStrain={primaryStrain}
									onPrimaryChange={setPrimaryStrain}
									allowPrimary={true}
								/>
							</div>
							<div className='space-y-2'>
								<Label htmlFor='facility'>Facility</Label>
								<Select
									value={cycleData.facility}
									onValueChange={(value) =>
										setCycleData({ ...cycleData, facility: value })
									}>
									<SelectTrigger>
										<SelectValue placeholder='Select facility' />
									</SelectTrigger>
									<SelectContent>
										<SelectItem value='Cape Town Facility'>
											Cape Town Facility
										</SelectItem>
										<SelectItem value='Johannesburg Facility'>
											Johannesburg Facility
										</SelectItem>
										<SelectItem value='Durban Facility'>
											Durban Facility
										</SelectItem>
									</SelectContent>
								</Select>
							</div>
							<div className='grid grid-cols-2 gap-4'>
								<div className='space-y-2'>
									<Label htmlFor='start_date'>Start Date</Label>
									<Input
										id='start_date'
										type='date'
										value={cycleData.start_date}
										onChange={(e) =>
											setCycleData({ ...cycleData, start_date: e.target.value })
										}
										required
									/>
								</div>
								<div className='space-y-2'>
									<Label htmlFor='expected_end_date'>Expected End Date</Label>
									<Input
										id='expected_end_date'
										type='date'
										value={cycleData.expected_end_date}
										onChange={(e) =>
											setCycleData({
												...cycleData,
												expected_end_date: e.target.value,
											})
										}
									/>
								</div>
							</div>
							<Button type='submit' className='w-full'>
								<Sprout className='mr-2 h-4 w-4' />
								Create Growth Cycle
							</Button>
						</form>
					</DialogContent>
				</Dialog>
			</div>

			{/* Stats Cards */}
			<div className='grid grid-cols-1 md:grid-cols-4 gap-4'>
				<Card>
					<CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
						<CardTitle className='text-sm font-medium text-muted-foreground'>
							Active Cycles
						</CardTitle>
						<Sprout className='h-4 w-4 text-primary' />
					</CardHeader>
					<CardContent>
						<div className='text-2xl font-bold text-foreground'>
							{cycles.filter((c) => c.status === "active").length}
						</div>
					</CardContent>
				</Card>
				<Card>
					<CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
						<CardTitle className='text-sm font-medium text-muted-foreground'>
							Planning
						</CardTitle>
						<Calendar className='h-4 w-4 text-blue-500' />
					</CardHeader>
					<CardContent>
						<div className='text-2xl font-bold text-foreground'>
							{cycles.filter((c) => c.status === "planning").length}
						</div>
					</CardContent>
				</Card>
				<Card>
					<CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
						<CardTitle className='text-sm font-medium text-muted-foreground'>
							Completed
						</CardTitle>
						<Target className='h-4 w-4 text-green-500' />
					</CardHeader>
					<CardContent>
						<div className='text-2xl font-bold text-foreground'>
							{cycles.filter((c) => c.status === "completed").length}
						</div>
					</CardContent>
				</Card>
				<Card>
					<CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
						<CardTitle className='text-sm font-medium text-muted-foreground'>
							Total Cycles
						</CardTitle>
						<MoreHorizontal className='h-4 w-4 text-muted-foreground' />
					</CardHeader>
					<CardContent>
						<div className='text-2xl font-bold text-foreground'>
							{cycles.length}
						</div>
					</CardContent>
				</Card>
			</div>

			<Card>
				<CardHeader>
					<div className='flex items-center justify-between'>
						<div>
							<CardTitle>Growth Cycles</CardTitle>
							<CardDescription>
								{cycles.length} total growth cycles
							</CardDescription>
						</div>
						<div className='relative w-64'>
							<Search className='absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground' />
							<Input
								placeholder='Search cycles...'
								value={searchTerm}
								onChange={(e) => setSearchTerm(e.target.value)}
								className='pl-8'
							/>
						</div>
					</div>
				</CardHeader>
				<CardContent>
					{loading ? (
						<div className='text-center py-4'>
							<p className='text-muted-foreground'>Loading growth cycles...</p>
						</div>
					) : (
						<Table>
							<TableHeader>
								<TableRow>
									<TableHead>Cycle Name</TableHead>
									<TableHead>Strain</TableHead>
									<TableHead>Facility</TableHead>
									<TableHead>Status</TableHead>
									<TableHead>Start Date</TableHead>
									<TableHead>Expected End</TableHead>
									<TableHead className='w-[50px]'></TableHead>
								</TableRow>
							</TableHeader>
							<TableBody>
								{filteredCycles.map((cycle) => (
									<TableRow key={cycle.id}>
										<TableCell className='font-medium'>
											<button
												onClick={() => handleViewCycle(cycle)}
												className='text-primary hover:underline text-left'>
												{cycle.name}
											</button>
										</TableCell>
										<TableCell>
											{getStrainNames(cycle).map((name, index, arr) => (
												<span key={name}>
													{name}
													{index < arr.length - 1 && ", "}
												</span>
											))}
										</TableCell>
										<TableCell className='text-muted-foreground'>
											{cycle.facility_location}
										</TableCell>
										<TableCell>
											<Badge className={getStatusBadgeColor(cycle.status)}>
												{cycle.status}
											</Badge>
										</TableCell>
										<TableCell className='text-muted-foreground'>
											{new Date(cycle.start_date).toLocaleDateString()}
										</TableCell>
										<TableCell className='text-muted-foreground'>
											{cycle.end_date
												? new Date(cycle.end_date).toLocaleDateString()
												: "Not set"}
										</TableCell>
										<TableCell>
											<DropdownMenu>
												<DropdownMenuTrigger asChild>
													<Button variant='ghost' size='sm'>
														<MoreHorizontal className='h-4 w-4' />
													</Button>
												</DropdownMenuTrigger>
												<DropdownMenuContent align='end'>
													<DropdownMenuItem
														onClick={() => handleViewCycle(cycle)}>
														<Eye className='mr-2 h-4 w-4' />
														View Details
													</DropdownMenuItem>
													<DropdownMenuItem
														onClick={() => handleEditCycle(cycle)}>
														<Edit className='mr-2 h-4 w-4' />
														Edit Cycle
													</DropdownMenuItem>
													<DropdownMenuItem
														onClick={() => handleAddBatches(cycle)}>
														<Plus className='mr-2 h-4 w-4' />
														Add Batches
													</DropdownMenuItem>
													<DropdownMenuSeparator />
													<DropdownMenuItem
														onClick={() => handleDeleteCycle(cycle)}
														className='text-destructive'>
														<Trash2 className='mr-2 h-4 w-4' />
														Delete
													</DropdownMenuItem>
												</DropdownMenuContent>
											</DropdownMenu>
										</TableCell>
									</TableRow>
								))}
							</TableBody>
						</Table>
					)}
				</CardContent>
			</Card>

			{/* Edit Dialog */}
			<Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
				<DialogContent className='sm:max-w-[425px]'>
					<DialogHeader>
						<DialogTitle>Edit Growth Cycle</DialogTitle>
						<DialogDescription>
							Update the details of your cultivation cycle.
						</DialogDescription>
					</DialogHeader>
					<form onSubmit={handleUpdateCycle} className='space-y-4'>
						<div className='space-y-2'>
							<Label htmlFor='edit-name'>Cycle Name</Label>
							<Input
								id='edit-name'
								placeholder='e.g., OG Kush - January 2025'
								value={cycleData.name}
								onChange={(e) =>
									setCycleData({ ...cycleData, name: e.target.value })
								}
								required
							/>
						</div>
						<div className='space-y-2'>
							<Label>Strains</Label>
							<StrainMultiSelect
								selectedStrains={selectedStrains}
								onStrainsChange={setSelectedStrains}
								primaryStrain={primaryStrain}
								onPrimaryChange={setPrimaryStrain}
								allowPrimary={true}
							/>
						</div>
						<div className='space-y-2'>
							<Label htmlFor='edit-facility'>Facility</Label>
							<Select
								value={cycleData.facility}
								onValueChange={(value) =>
									setCycleData({ ...cycleData, facility: value })
								}>
								<SelectTrigger>
									<SelectValue placeholder='Select facility' />
								</SelectTrigger>
								<SelectContent>
									<SelectItem value='Cape Town Facility'>
										Cape Town Facility
									</SelectItem>
									<SelectItem value='Johannesburg Facility'>
										Johannesburg Facility
									</SelectItem>
									<SelectItem value='Durban Facility'>
										Durban Facility
									</SelectItem>
								</SelectContent>
							</Select>
						</div>
						<div className='grid grid-cols-2 gap-4'>
							<div className='space-y-2'>
								<Label htmlFor='edit-start_date'>Start Date</Label>
								<Input
									id='edit-start_date'
									type='date'
									value={cycleData.start_date}
									onChange={(e) =>
										setCycleData({ ...cycleData, start_date: e.target.value })
									}
									required
								/>
							</div>
							<div className='space-y-2'>
								<Label htmlFor='edit-expected_end_date'>
									Expected End Date
								</Label>
								<Input
									id='edit-expected_end_date'
									type='date'
									value={cycleData.expected_end_date}
									onChange={(e) =>
										setCycleData({
											...cycleData,
											expected_end_date: e.target.value,
										})
									}
								/>
							</div>
						</div>
						<div className='flex gap-2'>
							<Button type='submit' className='flex-1'>
								<Sprout className='mr-2 h-4 w-4' />
								Update Cycle
							</Button>
							<Button
								type='button'
								variant='outline'
								onClick={() => setEditDialogOpen(false)}>
								Cancel
							</Button>
						</div>
					</form>
				</DialogContent>
			</Dialog>

			{/* Delete Confirmation Dialog */}
			<AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
				<AlertDialogContent>
					<AlertDialogHeader>
						<AlertDialogTitle>Delete Growth Cycle</AlertDialogTitle>
						<AlertDialogDescription>
							Are you sure you want to delete "{cycleToDelete?.name}"? This
							action cannot be undone.
							{cycleToDelete && (
								<div className='mt-2 text-sm text-muted-foreground'>
									This will also remove all strain associations for this cycle.
								</div>
							)}
						</AlertDialogDescription>
					</AlertDialogHeader>
					<AlertDialogFooter>
						<AlertDialogCancel>Cancel</AlertDialogCancel>
						<AlertDialogAction
							onClick={confirmDelete}
							className='bg-destructive text-destructive-foreground hover:bg-destructive/90'>
							Delete
						</AlertDialogAction>
					</AlertDialogFooter>
				</AlertDialogContent>
			</AlertDialog>
		</div>
	);
};

export default GrowthCycles;

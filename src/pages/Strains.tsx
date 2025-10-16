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
import { Textarea } from "@/components/ui/textarea";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "@/components/ui/dialog";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@/components/ui/table";
import { Plus, Search, Dna, Edit, Trash2 } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import apiCaller from "@/lib/api-caller";
import { API_ROUTES } from "@/constants/api-routes";
import { useToast } from "@/hooks/use-toast";

interface Strain {
	id: string;
	name: string;
	description: string | null;
	genetics: string | null;
	flowering_time_days: number | null;
	is_active: boolean;
	created_by: string;
	created_at: string;
	updated_at: string;
}

const Strains = () => {
	const [strains, setStrains] = useState<Strain[]>([]);
	const [loading, setLoading] = useState(true);
	const [searchTerm, setSearchTerm] = useState("");
	const [createDialogOpen, setCreateDialogOpen] = useState(false);
	const [editingStrain, setEditingStrain] = useState<Strain | null>(null);
	const [strainData, setStrainData] = useState({
		name: "",
		description: "",
		genetics: "",
		flowering_time_days: "",
	});

	const { user } = useAuth();
	const { toast } = useToast();

	useEffect(() => {
		fetchStrains();
	}, []);

	const fetchStrains = async () => {
		try {
			const response = await apiCaller(API_ROUTES.ERP.STRAINS.LIST, "GET");
			setStrains(response.data.data.items || []);
		} catch (error: any) {
			console.error("Error fetching strains:", error);
			const errorMessage =
				error.response?.data?.error ||
				error.response?.data?.message ||
				error.message ||
				"Failed to fetch strains. Please try again.";
			toast({
				title: "Error",
				description: errorMessage,
				variant: "destructive",
			});
		} finally {
			setLoading(false);
		}
	};

	const handleCreateStrain = async (e: React.FormEvent) => {
		e.preventDefault();

		try {
			await apiCaller(API_ROUTES.ERP.STRAINS.CREATE, "POST", {
				name: strainData.name,
				description: strainData.description || null,
				genetics: strainData.genetics || null,
				flowering_time_days: strainData.flowering_time_days
					? parseInt(strainData.flowering_time_days)
					: null,
			});

			toast({
				title: "Strain Created",
				description: `Strain "${strainData.name}" has been created successfully.`,
			});

			resetForm();
			fetchStrains();
		} catch (error: any) {
			console.error("Error creating strain:", error);
			const errorMessage =
				error.response?.data?.error ||
				error.response?.data?.message ||
				error.message ||
				"Failed to create strain. Please try again.";
			toast({
				title: "Error",
				description: errorMessage,
				variant: "destructive",
			});
		}
	};

	const handleUpdateStrain = async (e: React.FormEvent) => {
		e.preventDefault();
		if (!editingStrain) return;

		try {
			await apiCaller(API_ROUTES.ERP.STRAINS.UPDATE(editingStrain.id), "PUT", {
				name: strainData.name,
				description: strainData.description || null,
				genetics: strainData.genetics || null,
				flowering_time_days: strainData.flowering_time_days
					? parseInt(strainData.flowering_time_days)
					: null,
			});

			toast({
				title: "Strain Updated",
				description: `Strain "${strainData.name}" has been updated successfully.`,
			});

			resetForm();
			fetchStrains();
		} catch (error: any) {
			console.error("Error updating strain:", error);
			const errorMessage =
				error.response?.data?.error ||
				error.response?.data?.message ||
				error.message ||
				"Failed to update strain. Please try again.";
			toast({
				title: "Error",
				description: errorMessage,
				variant: "destructive",
			});
		}
	};

	const handleToggleActive = async (strain: Strain) => {
		try {
			await apiCaller(API_ROUTES.ERP.STRAINS.UPDATE(strain.id), "PATCH", {
				is_active: !strain.is_active,
			});

			toast({
				title: "Strain Updated",
				description: `Strain "${strain.name}" has been ${
					!strain.is_active ? "activated" : "deactivated"
				}.`,
			});

			fetchStrains();
		} catch (error: any) {
			console.error("Error toggling strain status:", error);
			const errorMessage =
				error.response?.data?.error ||
				error.response?.data?.message ||
				error.message ||
				"Failed to update strain status. Please try again.";
			toast({
				title: "Error",
				description: errorMessage,
				variant: "destructive",
			});
		}
	};

	const resetForm = () => {
		setStrainData({
			name: "",
			description: "",
			genetics: "",
			flowering_time_days: "",
		});
		setEditingStrain(null);
		setCreateDialogOpen(false);
	};

	const startEdit = (strain: Strain) => {
		setEditingStrain(strain);
		setStrainData({
			name: strain.name,
			description: strain.description || "",
			genetics: strain.genetics || "",
			flowering_time_days: strain.flowering_time_days?.toString() || "",
		});
		setCreateDialogOpen(true);
	};

	const filteredStrains = strains.filter(
		(strain) =>
			strain.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
			(strain.genetics &&
				strain.genetics.toLowerCase().includes(searchTerm.toLowerCase())) ||
			(strain.description &&
				strain.description.toLowerCase().includes(searchTerm.toLowerCase()))
	);

	return (
		<div className='space-y-6'>
			<div className='flex items-center justify-between'>
				<div>
					<h1 className='text-3xl font-bold text-foreground'>Strain Library</h1>
					<p className='text-muted-foreground'>
						Manage your strain catalog and genetics information
					</p>
				</div>

				<Dialog
					open={createDialogOpen}
					onOpenChange={(open) => {
						setCreateDialogOpen(open);
						if (!open) resetForm();
					}}>
					<DialogTrigger asChild>
						<Button>
							<Plus className='mr-2 h-4 w-4' />
							Add Strain
						</Button>
					</DialogTrigger>
					<DialogContent className='sm:max-w-[500px]'>
						<DialogHeader>
							<DialogTitle>
								{editingStrain ? "Edit Strain" : "Add New Strain"}
							</DialogTitle>
							<DialogDescription>
								{editingStrain
									? "Update strain information"
									: "Add a new strain to your library"}
							</DialogDescription>
						</DialogHeader>
						<form
							onSubmit={editingStrain ? handleUpdateStrain : handleCreateStrain}
							className='space-y-4'>
							<div className='space-y-2'>
								<Label htmlFor='name'>Strain Name</Label>
								<Input
									id='name'
									placeholder='e.g., OG Kush'
									value={strainData.name}
									onChange={(e) =>
										setStrainData({ ...strainData, name: e.target.value })
									}
									required
								/>
							</div>
							<div className='space-y-2'>
								<Label htmlFor='genetics'>Genetics</Label>
								<Input
									id='genetics'
									placeholder='e.g., Hybrid (60% Indica / 40% Sativa)'
									value={strainData.genetics}
									onChange={(e) =>
										setStrainData({ ...strainData, genetics: e.target.value })
									}
								/>
							</div>
							<div className='space-y-2'>
								<Label htmlFor='flowering_time'>Flowering Time (days)</Label>
								<Input
									id='flowering_time'
									type='number'
									min='1'
									max='200'
									placeholder='e.g., 65'
									value={strainData.flowering_time_days}
									onChange={(e) =>
										setStrainData({
											...strainData,
											flowering_time_days: e.target.value,
										})
									}
								/>
							</div>
							<div className='space-y-2'>
								<Label htmlFor='description'>Description</Label>
								<Textarea
									id='description'
									placeholder='Describe the strain characteristics, effects, growing notes...'
									value={strainData.description}
									onChange={(e) =>
										setStrainData({
											...strainData,
											description: e.target.value,
										})
									}
									rows={3}
								/>
							</div>
							<Button type='submit' className='w-full'>
								<Dna className='mr-2 h-4 w-4' />
								{editingStrain ? "Update Strain" : "Add Strain"}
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
							Total Strains
						</CardTitle>
						<Dna className='h-4 w-4 text-primary' />
					</CardHeader>
					<CardContent>
						<div className='text-2xl font-bold text-foreground'>
							{strains.length}
						</div>
					</CardContent>
				</Card>
				<Card>
					<CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
						<CardTitle className='text-sm font-medium text-muted-foreground'>
							Active Strains
						</CardTitle>
						<Dna className='h-4 w-4 text-green-500' />
					</CardHeader>
					<CardContent>
						<div className='text-2xl font-bold text-foreground'>
							{strains.filter((s) => s.is_active).length}
						</div>
					</CardContent>
				</Card>
				<Card>
					<CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
						<CardTitle className='text-sm font-medium text-muted-foreground'>
							Avg Flower Time
						</CardTitle>
						<Dna className='h-4 w-4 text-blue-500' />
					</CardHeader>
					<CardContent>
						<div className='text-2xl font-bold text-foreground'>
							{strains.filter((s) => s.flowering_time_days).length > 0
								? Math.round(
										strains
											.filter((s) => s.flowering_time_days)
											.reduce(
												(sum, s) => sum + (s.flowering_time_days || 0),
												0
											) / strains.filter((s) => s.flowering_time_days).length
								  )
								: 0}{" "}
							days
						</div>
					</CardContent>
				</Card>
				<Card>
					<CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
						<CardTitle className='text-sm font-medium text-muted-foreground'>
							Inactive Strains
						</CardTitle>
						<Dna className='h-4 w-4 text-gray-500' />
					</CardHeader>
					<CardContent>
						<div className='text-2xl font-bold text-foreground'>
							{strains.filter((s) => !s.is_active).length}
						</div>
					</CardContent>
				</Card>
			</div>

			<Card>
				<CardHeader>
					<div className='flex items-center justify-between'>
						<div>
							<CardTitle>Strain Catalog</CardTitle>
							<CardDescription>{strains.length} total strains</CardDescription>
						</div>
						<div className='relative w-64'>
							<Search className='absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground' />
							<Input
								placeholder='Search strains...'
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
							<p className='text-muted-foreground'>Loading strains...</p>
						</div>
					) : (
						<Table>
							<TableHeader>
								<TableRow>
									<TableHead>Name</TableHead>
									<TableHead>Genetics</TableHead>
									<TableHead>Flower Time</TableHead>
									<TableHead>Status</TableHead>
									<TableHead>Description</TableHead>
									<TableHead>Actions</TableHead>
								</TableRow>
							</TableHeader>
							<TableBody>
								{filteredStrains.map((strain) => (
									<TableRow key={strain.id}>
										<TableCell className='font-medium'>{strain.name}</TableCell>
										<TableCell className='text-muted-foreground'>
											{strain.genetics || "Not specified"}
										</TableCell>
										<TableCell className='text-muted-foreground'>
											{strain.flowering_time_days
												? `${strain.flowering_time_days} days`
												: "Not specified"}
										</TableCell>
										<TableCell>
											<Badge
												className={
													strain.is_active
														? "bg-green-100 text-green-800"
														: "bg-gray-100 text-gray-800"
												}
												onClick={() => handleToggleActive(strain)}
												style={{ cursor: "pointer" }}>
												{strain.is_active ? "Active" : "Inactive"}
											</Badge>
										</TableCell>
										<TableCell className='text-muted-foreground max-w-xs'>
											<div className='truncate'>
												{strain.description || "No description"}
											</div>
										</TableCell>
										<TableCell>
											<div className='flex gap-2'>
												<Button
													variant='ghost'
													size='sm'
													onClick={() => startEdit(strain)}>
													<Edit className='h-4 w-4' />
												</Button>
											</div>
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

export default Strains;

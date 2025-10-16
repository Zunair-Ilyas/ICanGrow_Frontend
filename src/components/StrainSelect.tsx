import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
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
import { Plus } from "lucide-react";
import apiCaller from "@/lib/api-caller";
import { API_ROUTES } from "@/constants/api-routes";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";

interface Strain {
	id: string;
	name: string;
	description?: string;
	genetics?: string;
	flowering_time_days?: number;
	is_active: boolean;
}

interface Props {
	selectedStrain: string;
	onStrainChange: (strainId: string) => void;
	cycleId?: string;
	disabled?: boolean;
	placeholder?: string;
}

export const StrainSelect: React.FC<Props> = ({
	selectedStrain,
	onStrainChange,
	cycleId,
	disabled = false,
	placeholder = "Select strain...",
}) => {
	const [strains, setStrains] = useState<Strain[]>([]);
	const [loading, setLoading] = useState(false);
	const [quickAddOpen, setQuickAddOpen] = useState(false);
	const [newStrainName, setNewStrainName] = useState("");

	const { user } = useAuth();
	const { toast } = useToast();

	useEffect(() => {
		fetchStrains();
	}, [cycleId]);

	const fetchStrains = async () => {
		setLoading(true);
		try {
			// For now, fetch all active strains
			// TODO: Implement cycle-specific strain fetching when backend supports it
			const response = await apiCaller(API_ROUTES.ERP.STRAINS.LIST, "GET");
			const allStrains = response.data.data.items || [];

			// Filter to only active strains
			const activeStrains = allStrains.filter(
				(strain: Strain) => strain.is_active
			);
			setStrains(activeStrains);
		} catch (error: any) {
			console.error("Error fetching strains:", error);
			const errorMessage =
				error.response?.data?.error ||
				error.response?.data?.message ||
				error.message ||
				"Failed to fetch strains";
			toast({
				title: "Error",
				description: errorMessage,
				variant: "destructive",
			});
		} finally {
			setLoading(false);
		}
	};

	const handleQuickAdd = async (e: React.FormEvent) => {
		e.preventDefault();
		if (!newStrainName.trim()) return;

		try {
			const response = await apiCaller(API_ROUTES.ERP.STRAINS.CREATE, "POST", {
				name: newStrainName.trim(),
			});

			const newStrain = response.data.data;

			// TODO: Implement cycle-strain relationship when backend supports it
			// if (cycleId) {
			//   // Add strain to cycle
			// }

			// Add to local state and select it
			setStrains((prev) => [...prev, newStrain]);
			onStrainChange(newStrain.id);

			toast({
				title: "Strain Added",
				description: `Strain "${newStrainName}" has been created and selected.`,
			});

			setNewStrainName("");
			setQuickAddOpen(false);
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

	return (
		<div className='space-y-2'>
			<div className='flex gap-2'>
				<Select
					value={selectedStrain}
					onValueChange={onStrainChange}
					disabled={disabled || loading}>
					<SelectTrigger className='flex-1'>
						<SelectValue
							placeholder={loading ? "Loading strains..." : placeholder}
						/>
					</SelectTrigger>
					<SelectContent>
						{strains.map((strain) => (
							<SelectItem key={strain.id} value={strain.id}>
								<div>
									<div className='font-medium'>{strain.name}</div>
									{strain.genetics && (
										<div className='text-xs text-muted-foreground'>
											{strain.genetics}
										</div>
									)}
								</div>
							</SelectItem>
						))}
					</SelectContent>
				</Select>

				<Dialog open={quickAddOpen} onOpenChange={setQuickAddOpen}>
					<DialogTrigger asChild>
						<Button variant='outline' size='icon' disabled={disabled}>
							<Plus className='h-4 w-4' />
						</Button>
					</DialogTrigger>
					<DialogContent className='sm:max-w-[425px]'>
						<DialogHeader>
							<DialogTitle>Quick Add Strain</DialogTitle>
							<DialogDescription>
								Add a new strain {cycleId ? "to this cycle" : "to your library"}{" "}
								and select it.
							</DialogDescription>
						</DialogHeader>
						<form onSubmit={handleQuickAdd} className='space-y-4'>
							<div className='space-y-2'>
								<Label htmlFor='strain-name'>Strain Name</Label>
								<Input
									id='strain-name'
									placeholder='e.g., Purple Haze'
									value={newStrainName}
									onChange={(e) => setNewStrainName(e.target.value)}
									required
								/>
							</div>
							<div className='flex gap-2'>
								<Button type='submit' className='flex-1'>
									Add & Select
								</Button>
								<Button
									type='button'
									variant='outline'
									onClick={() => setQuickAddOpen(false)}>
									Cancel
								</Button>
							</div>
						</form>
					</DialogContent>
				</Dialog>
			</div>
		</div>
	);
};

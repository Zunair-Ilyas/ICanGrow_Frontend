import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "@/components/ui/dialog";
import {
	Popover,
	PopoverContent,
	PopoverTrigger,
} from "@/components/ui/popover";
import {
	Command,
	CommandEmpty,
	CommandGroup,
	CommandInput,
	CommandItem,
	CommandList,
} from "@/components/ui/command";
import { Check, ChevronsUpDown, Plus, X } from "lucide-react";
import { cn } from "@/lib/utils";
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
	selectedStrains: string[];
	onStrainsChange: (strains: string[]) => void;
	onPrimaryChange?: (primaryId: string | null) => void;
	primaryStrain?: string | null;
	allowPrimary?: boolean;
	disabled?: boolean;
}

export const StrainMultiSelect: React.FC<Props> = ({
	selectedStrains,
	onStrainsChange,
	onPrimaryChange,
	primaryStrain,
	allowPrimary = false,
	disabled = false,
}) => {
	const [open, setOpen] = useState(false);
	const [strains, setStrains] = useState<Strain[]>([]);
	const [loading, setLoading] = useState(false);
	const [quickAddOpen, setQuickAddOpen] = useState(false);
	const [newStrainName, setNewStrainName] = useState("");

	const { user } = useAuth();
	const { toast } = useToast();

	useEffect(() => {
		fetchStrains();
	}, []);

	const fetchStrains = async () => {
		setLoading(true);
		try {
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

			// Add to local state
			setStrains((prev) => [...prev, newStrain]);

			// Add to selection
			onStrainsChange([...selectedStrains, newStrain.id]);

			// Set as primary if it's the first strain
			if (allowPrimary && selectedStrains.length === 0 && onPrimaryChange) {
				onPrimaryChange(newStrain.id);
			}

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

	const handleStrainToggle = (strainId: string) => {
		const newSelected = selectedStrains.includes(strainId)
			? selectedStrains.filter((id) => id !== strainId)
			: [...selectedStrains, strainId];

		onStrainsChange(newSelected);

		// Handle primary strain logic
		if (allowPrimary && onPrimaryChange) {
			if (!selectedStrains.includes(strainId) && newSelected.length === 1) {
				// First strain selected becomes primary
				onPrimaryChange(strainId);
			} else if (
				selectedStrains.includes(strainId) &&
				primaryStrain === strainId
			) {
				// If removing the primary strain, set first remaining as primary
				const remaining = newSelected.filter((id) => id !== strainId);
				onPrimaryChange(remaining.length > 0 ? remaining[0] : null);
			}
		}
	};

	const handlePrimaryChange = (strainId: string) => {
		if (onPrimaryChange) {
			onPrimaryChange(primaryStrain === strainId ? null : strainId);
		}
	};

	const removeStrain = (strainId: string) => {
		const newSelected = selectedStrains.filter((id) => id !== strainId);
		onStrainsChange(newSelected);

		if (allowPrimary && onPrimaryChange && primaryStrain === strainId) {
			onPrimaryChange(newSelected.length > 0 ? newSelected[0] : null);
		}
	};

	const selectedStrainNames = strains
		.filter((strain) => selectedStrains.includes(strain.id))
		.map((strain) => strain.name);

	return (
		<div className='space-y-2'>
			<Popover open={open} onOpenChange={setOpen}>
				<PopoverTrigger asChild>
					<Button
						variant='outline'
						role='combobox'
						aria-expanded={open}
						className='w-full justify-between'
						disabled={disabled}>
						{selectedStrains.length > 0
							? `${selectedStrains.length} strain${
									selectedStrains.length > 1 ? "s" : ""
							  } selected`
							: "Select strains..."}
						<ChevronsUpDown className='ml-2 h-4 w-4 shrink-0 opacity-50' />
					</Button>
				</PopoverTrigger>
				<PopoverContent className='w-full p-0'>
					<Command>
						<CommandInput placeholder='Search strains...' />
						<CommandList>
							<CommandEmpty>
								<div className='py-6 text-center'>
									<p className='text-sm text-muted-foreground mb-2'>
										No strains found.
									</p>
									<Dialog open={quickAddOpen} onOpenChange={setQuickAddOpen}>
										<DialogTrigger asChild>
											<Button variant='outline' size='sm'>
												<Plus className='mr-2 h-4 w-4' />
												Add New Strain
											</Button>
										</DialogTrigger>
									</Dialog>
								</div>
							</CommandEmpty>
							<CommandGroup>
								{strains.map((strain) => (
									<CommandItem
										key={strain.id}
										onSelect={() => handleStrainToggle(strain.id)}>
										<div className='flex items-center space-x-2 w-full'>
											<Checkbox
												checked={selectedStrains.includes(strain.id)}
												onChange={() => handleStrainToggle(strain.id)}
											/>
											<div className='flex-1'>
												<div className='font-medium'>{strain.name}</div>
												{strain.genetics && (
													<div className='text-xs text-muted-foreground'>
														{strain.genetics}
													</div>
												)}
											</div>
											{allowPrimary && selectedStrains.includes(strain.id) && (
												<Button
													variant={
														primaryStrain === strain.id ? "default" : "outline"
													}
													size='sm'
													onClick={(e) => {
														e.stopPropagation();
														handlePrimaryChange(strain.id);
													}}>
													{primaryStrain === strain.id
														? "Primary"
														: "Set Primary"}
												</Button>
											)}
										</div>
									</CommandItem>
								))}
								{strains.length > 0 && (
									<CommandItem onSelect={() => setQuickAddOpen(true)}>
										<Plus className='mr-2 h-4 w-4' />
										Add New Strain
									</CommandItem>
								)}
							</CommandGroup>
						</CommandList>
					</Command>
				</PopoverContent>
			</Popover>

			{/* Selected strains display */}
			{selectedStrains.length > 0 && (
				<div className='flex flex-wrap gap-2'>
					{strains
						.filter((strain) => selectedStrains.includes(strain.id))
						.map((strain) => (
							<Badge
								key={strain.id}
								variant={primaryStrain === strain.id ? "default" : "secondary"}
								className='flex items-center gap-1'>
								{strain.name}
								{primaryStrain === strain.id && (
									<span className='text-xs opacity-75'>(Primary)</span>
								)}
								<X
									className='h-3 w-3 cursor-pointer hover:text-destructive'
									onClick={() => removeStrain(strain.id)}
								/>
							</Badge>
						))}
				</div>
			)}

			{/* Quick Add Dialog */}
			<Dialog open={quickAddOpen} onOpenChange={setQuickAddOpen}>
				<DialogContent className='sm:max-w-[425px]'>
					<DialogHeader>
						<DialogTitle>Quick Add Strain</DialogTitle>
						<DialogDescription>
							Add a new strain to your library and select it for this cycle.
						</DialogDescription>
					</DialogHeader>
					<form onSubmit={handleQuickAdd} className='space-y-4'>
						<div className='space-y-2'>
							<Label htmlFor='strain-name'>Strain Name</Label>
							<Input
								id='strain-name'
								placeholder='e.g., Blue Dream'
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
	);
};

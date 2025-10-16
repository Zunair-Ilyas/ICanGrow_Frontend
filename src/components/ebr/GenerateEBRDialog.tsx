import { useState, useEffect } from "react";
import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Loader2, FileText } from "lucide-react";
import { QMSService, ERPService, EBR } from "@/services";
import { useToast } from "@/hooks/use-toast";

interface Batch {
	id: string;
	name: string;
	strain: string;
	current_stage: string;
	plant_count: number;
	progress: number;
}

interface GenerateEBRDialogProps {
	onEBRGenerated: () => void;
}

export const GenerateEBRDialog = ({
	onEBRGenerated,
}: GenerateEBRDialogProps) => {
	const [open, setOpen] = useState(false);
	const [batches, setBatches] = useState<Batch[]>([]);
	const [selectedBatch, setSelectedBatch] = useState<string>("");
	const [loading, setLoading] = useState(false);
	const [fetchingBatches, setFetchingBatches] = useState(false);
	const { toast } = useToast();

	// ERP service will be created when needed inside the effect to avoid changing dependencies

	// Inline fetch logic: call API per-stage to avoid server enum validation (no comma-separated stage param)
	useEffect(() => {
		if (!open) return;

		(async () => {
			const erpService = new ERPService();
			setFetchingBatches(true);
			try {
				const stages = ["packaging", "harvest"];
				const allResults: Batch[] = [];

				for (const s of stages) {
					try {
						const res = await erpService.getBatches({
							stage: s,
							status: "active",
							limit: 50,
						});
						if (Array.isArray(res.data)) {
							res.data.forEach((item: unknown) => {
								const b = item as Record<string, unknown>;
								const id = String(b.id || b.batch_id || "");
								const name = String(b.name || b.batch_number || "");
								const strain = String(b.strain || b.strain_id || "");
								const stage = String(b.current_stage || b.stage || "");

								if (id) {
									allResults.push({
										id,
										name,
										strain,
										current_stage: stage,
										plant_count: Number(b.plant_count || 0),
										progress: Number(b.progress || 0),
									});
								}
							});
						}
					} catch (innerErr) {
						console.warn("Failed to fetch batches for stage", s, innerErr);
					}
				}

				// Deduplicate by id
				const unique = allResults.reduce<Record<string, Batch>>((acc, b) => {
					acc[b.id] = acc[b.id] || b;
					return acc;
				}, {});

				setBatches(Object.values(unique));
			} catch (err) {
				console.error("Error fetching eligible batches:", err);
				toast({
					title: "Error",
					description: "Failed to fetch eligible batches",
					variant: "destructive",
				});
			} finally {
				setFetchingBatches(false);
			}
		})();
	}, [open, toast]);

	const qmsService = new QMSService();

	const handleGenerateEBR = async () => {
		if (!selectedBatch) {
			toast({
				title: "Error",
				description: "Please select a batch",
				variant: "destructive",
			});
			return;
		}

		setLoading(true);
		try {
			const ebrData: Partial<EBR> = {
				batch_id: selectedBatch,
			};

			await qmsService.createEBR(ebrData);

			toast({
				title: "Success",
				description: "eBR record generated successfully",
			});

			setOpen(false);
			setSelectedBatch("");
			onEBRGenerated();
		} catch (error) {
			console.error("Error generating eBR:", error);
			toast({
				title: "Error",
				description: "Failed to generate eBR record",
				variant: "destructive",
			});
		} finally {
			setLoading(false);
		}
	};

	const getStageColor = (stage: string) => {
		switch (stage) {
			case "packaging":
				return "bg-blue-500/10 text-blue-700 border-blue-200";
			case "harvest":
				return "bg-green-500/10 text-green-700 border-green-200";
			default:
				return "bg-gray-500/10 text-gray-700 border-gray-200";
		}
	};

	return (
		<Dialog open={open} onOpenChange={setOpen}>
			<DialogTrigger asChild>
				<Button>
					<FileText className="w-4 h-4 mr-2" />
					Generate eBR
				</Button>
			</DialogTrigger>
			<DialogContent className="max-w-2xl">
				<DialogHeader>
					<DialogTitle>Generate Electronic Batch Record</DialogTitle>
				</DialogHeader>

				<div className="space-y-6">
					<div className="space-y-2">
						<label className="text-sm font-medium">Select Batch</label>
						<Select value={selectedBatch} onValueChange={setSelectedBatch}>
							<SelectTrigger>
								<SelectValue
									placeholder={
										fetchingBatches
											? "Loading batches..."
											: "Choose a batch to generate eBR"
									}
								/>
							</SelectTrigger>
							<SelectContent>
								{batches.map((batch) => (
									<SelectItem key={batch.id} value={batch.id}>
										<div className="flex items-center gap-2">
											<span className="font-medium">{batch.name}</span>
											<Badge className={getStageColor(batch.current_stage)}>
												{batch.current_stage}
											</Badge>
											<span className="text-sm text-muted-foreground">
												{batch.strain} • {batch.plant_count} plants
											</span>
										</div>
									</SelectItem>
								))}
							</SelectContent>
						</Select>
					</div>

					{batches.length === 0 && !fetchingBatches && (
						<div className="text-center py-8 text-muted-foreground">
							<FileText className="w-12 h-12 mx-auto mb-4 opacity-50" />
							<p>No eligible batches found</p>
							<p className="text-sm">
								Only batches in packaging or harvest stages can generate eBR
								records
							</p>
						</div>
					)}

					{fetchingBatches && (
						<div className="text-center py-8">
							<Loader2 className="w-6 h-6 animate-spin mx-auto mb-2" />
							<p className="text-sm text-muted-foreground">
								Loading eligible batches...
							</p>
						</div>
					)}

					<div className="flex gap-2 justify-end">
						<Button variant="outline" onClick={() => setOpen(false)}>
							Cancel
						</Button>
						<Button
							onClick={handleGenerateEBR}
							disabled={!selectedBatch || loading}>
							{loading ? (
								<>
									<Loader2 className="w-4 h-4 mr-2 animate-spin" />
									Generating...
								</>
							) : (
								"Generate eBR"
							)}
						</Button>
					</div>
				</div>
			</DialogContent>
		</Dialog>
	);
};

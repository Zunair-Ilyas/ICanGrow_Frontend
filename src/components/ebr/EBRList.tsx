import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import {
	Search,
	Eye,
	CheckCircle,
	XCircle,
	Download,
	FileText,
	RefreshCw,
	AlertCircle,
} from "lucide-react";
import { QMSService, EBR, DEFAULT_PAGE_LIMIT } from "@/services";
import { useAuth } from "@/contexts/AuthContext";
import { EBRDetail } from "./EBRDetail";
import { GenerateEBRDialog } from "./GenerateEBRDialog";
import { useToast } from "@/hooks/use-toast";
import { usePagination } from "@/hooks/usePagination";
import { TablePagination } from "@/components/ui/table-pagination";

interface EBRRecord {
	id: string;
	ebr_number: string;
	batch_id: string;
	batch_name: string;
	strain: string;
	start_date: string;
	completion_date: string;
	compliance_status: string;
	compliance_score: number;
	pass_fail_status: string;
	created_at: string;
	updated_at: string;
}

export const EBRList = () => {
	const [ebrRecords, setEbrRecords] = useState<EBRRecord[]>([]);
	const [filteredRecords, setFilteredRecords] = useState<EBRRecord[]>([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);
	const [searchTerm, setSearchTerm] = useState("");
	const [statusFilter, setStatusFilter] = useState<string>("all");
	const [selectedEBR, setSelectedEBR] = useState<string | null>(null);
	const [debugInfo, setDebugInfo] = useState<any>(null);

	const { user, session, profile } = useAuth();
	const { toast } = useToast();

	// Pagination hook
	const pagination = usePagination({
		initialPage: 1,
		initialLimit: 20,
		total: 0,
	});

	useEffect(() => {
		fetchEBRRecords();
	}, [
		pagination.pagination.page,
		pagination.pagination.limit,
		searchTerm,
		statusFilter,
	]);

	// Force refresh when component mounts to ensure fresh data
	useEffect(() => {
		const handleVisibilityChange = () => {
			if (document.visibilityState === "visible") {
				fetchEBRRecords();
			}
		};

		document.addEventListener("visibilitychange", handleVisibilityChange);
		return () =>
			document.removeEventListener("visibilitychange", handleVisibilityChange);
	}, []);

	useEffect(() => {
		filterRecords();
	}, [ebrRecords, searchTerm, statusFilter]);

	const qmsService = new QMSService();

	const fetchEBRRecords = async (showToast = false) => {
		try {
			setLoading(true);
			setError(null);

			const filters: Record<string, unknown> = {
				page: pagination.pagination.page,
				limit: pagination.pagination.limit,
			};

			// Only add filters if they have valid values
			if (searchTerm && searchTerm.trim()) {
				filters.q = searchTerm.trim();
			}

			if (statusFilter && statusFilter !== "all") {
				filters.compliance_status = statusFilter;
			}

			// QMSService.getEBRs returns a PaginatedResponse<EBR> with shape { data: EBR[], total, page, limit }
			// but the underlying BaseApiService may also return the raw API response. Normalize both.
			// QMSService.getEBRs returns a PaginatedResponse<EBR> with { data: EBR[], total, page, limit }
			const res = await qmsService.getEBRs(filters as unknown as any);

			// Debug: log what the service returned
			console.debug("EBR fetch response:", res);

			const returnedData = Array.isArray(res.data)
				? (res.data as EBRRecord[])
				: [];
			const returnedTotal = typeof res.total === "number" ? res.total : 0;

			setEbrRecords(returnedData);
			pagination.setTotal(returnedTotal);
			// store debug info for tiny UI panel
			setDebugInfo({
				dataCount: returnedData.length,
				total: returnedTotal,
				raw: res,
			});

			if (showToast) {
				toast({
					title: "Data Refreshed",
					description: `Found ${returnedData.length || 0} eBR records`,
				});
			}
		} catch (err: unknown) {
			// Narrow unknown to get a useful message while satisfying lint rules
			const errorMessage = err instanceof Error ? err.message : String(err);
			console.error("💥 Unexpected error:", err);
			setError(`Unexpected error: ${errorMessage}`);
			toast({
				title: "Error",
				description: "Failed to fetch eBR records",
				variant: "destructive",
			});
		} finally {
			setLoading(false);
		}
	};

	const filterRecords = () => {
		let filtered = ebrRecords;

		if (searchTerm) {
			filtered = filtered.filter(
				(record) =>
					record.batch_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
					record.strain.toLowerCase().includes(searchTerm.toLowerCase()) ||
					record.ebr_number.toLowerCase().includes(searchTerm.toLowerCase())
			);
		}

		if (statusFilter !== "all") {
			filtered = filtered.filter(
				(record) => record.compliance_status === statusFilter
			);
		}

		setFilteredRecords(filtered);
	};

	const getStatusBadge = (status: string, score: number) => {
		const variants = {
			approved: "default",
			pending: "secondary",
			conditional: "outline",
			rejected: "destructive",
		} as const;

		return (
			<Badge variant={variants[status as keyof typeof variants] || "secondary"}>
				{status.charAt(0).toUpperCase() + status.slice(1)} ({score}%)
			</Badge>
		);
	};

	const handleGenerateEBR = () => {
		fetchEBRRecords(true); // Refresh the list after generation with toast
	};

	const handleForceRefresh = () => {
		// Clear all state and refetch
		setEbrRecords([]);
		setFilteredRecords([]);
		setSelectedEBR(null);
		setError(null);
		fetchEBRRecords(true);
	};

	if (selectedEBR) {
		return (
			<EBRDetail
				ebrId={selectedEBR}
				onBack={() => setSelectedEBR(null)}
				onUpdate={fetchEBRRecords}
			/>
		);
	}

	return (
		<div className="space-y-6">
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold text-foreground">
						Electronic Batch Records
					</h1>
					<p className="text-muted-foreground">
						Comprehensive cultivation compliance reports for regulatory review
					</p>
				</div>
				<div className="flex gap-2">
					<Button
						onClick={handleForceRefresh}
						variant="outline"
						size="sm"
						disabled={loading}>
						<RefreshCw
							className={`h-4 w-4 mr-2 ${loading ? "animate-spin" : ""}`}
						/>
						Refresh
					</Button>
					<GenerateEBRDialog onEBRGenerated={handleGenerateEBR} />
				</div>
			</div>

			<Card>
				<CardHeader>
					<div className="flex items-center justify-between">
						<CardTitle>Available Reports</CardTitle>
						<div className="flex gap-2">
							<div className="relative">
								<Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
								<Input
									placeholder="Search batch name, strain, or eBR number..."
									value={searchTerm}
									onChange={(e) => setSearchTerm(e.target.value)}
									className="pl-8 w-64"
								/>
							</div>
							<Select value={statusFilter} onValueChange={setStatusFilter}>
								<SelectTrigger className="w-40">
									<SelectValue placeholder="Filter by status" />
								</SelectTrigger>
								<SelectContent>
									<SelectItem value="all">All Status</SelectItem>
									<SelectItem value="approved">Approved ✓</SelectItem>
									<SelectItem value="pending">Pending Review</SelectItem>
									<SelectItem value="conditional">Conditional</SelectItem>
									<SelectItem value="rejected">Rejected ✗</SelectItem>
								</SelectContent>
							</Select>
						</div>
					</div>
				</CardHeader>
				<CardContent>
					{loading ? (
						<div className="text-center py-8 text-muted-foreground">
							<RefreshCw className="h-6 w-6 animate-spin mx-auto mb-2" />
							Loading eBR records...
						</div>
					) : error ? (
						<div className="text-center py-8">
							<AlertCircle className="h-8 w-8 text-destructive mx-auto mb-2" />
							<div className="text-destructive font-medium mb-2">
								Error Loading Data
							</div>
							<div className="text-sm text-muted-foreground mb-4">{error}</div>
							<Button onClick={handleForceRefresh} variant="outline" size="sm">
								<RefreshCw className="h-4 w-4 mr-2" />
								Try Again
							</Button>
						</div>
					) : filteredRecords.length === 0 ? (
						<div className="text-center py-8">
							<FileText className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
							<div className="text-muted-foreground mb-2">
								{searchTerm || statusFilter !== "all"
									? "No records match your filters"
									: "No eBR records found"}
							</div>
							{ebrRecords.length === 0 && (
								<div className="text-sm text-muted-foreground mb-4">
									Try generating some eBR records or check your database
									connection
								</div>
							)}
							<Button onClick={handleForceRefresh} variant="outline" size="sm">
								<RefreshCw className="h-4 w-4 mr-2" />
								Refresh Data
							</Button>
						</div>
					) : (
						<Table>
							<TableHeader>
								<TableRow>
									<TableHead>Report ID</TableHead>
									<TableHead>Batch</TableHead>
									<TableHead>Strain</TableHead>
									<TableHead>Timeline</TableHead>
									<TableHead>Compliance</TableHead>
									<TableHead>Status</TableHead>
									<TableHead>Actions</TableHead>
								</TableRow>
							</TableHeader>
							<TableBody>
								{filteredRecords.map((record) => (
									<TableRow key={record.id}>
										<TableCell className="font-mono text-sm">
											{record.ebr_number}
										</TableCell>
										<TableCell>
											<div className="font-medium">{record.batch_name}</div>
											<div className="text-xs text-muted-foreground">
												ID: {record.batch_id}
											</div>
										</TableCell>
										<TableCell>
											<Badge variant="outline" className="text-xs">
												{record.strain}
											</Badge>
										</TableCell>
										<TableCell>
											<div className="text-sm">
												<div>
													Start:{" "}
													{record.start_date
														? new Date(record.start_date).toLocaleDateString()
														: "-"}
												</div>
												<div className="text-xs text-muted-foreground">
													End:{" "}
													{record.completion_date
														? new Date(
																record.completion_date
														  ).toLocaleDateString()
														: "In Progress"}
												</div>
											</div>
										</TableCell>
										<TableCell>
											<div className="text-center">
												<div className="font-bold text-lg">
													{record.compliance_score || 0}
												</div>
												<div className="text-xs text-muted-foreground">
													/ 100
												</div>
											</div>
										</TableCell>
										<TableCell>
											{getStatusBadge(
												record.compliance_status,
												record.compliance_score || 0
											)}
										</TableCell>
										<TableCell>
											<div className="flex gap-2">
												<Button
													variant="default"
													size="sm"
													onClick={() => setSelectedEBR(record.id)}
													className="text-xs">
													<FileText className="h-4 w-4 mr-1" />
													View Report
												</Button>
											</div>
										</TableCell>
									</TableRow>
								))}
							</TableBody>
						</Table>
					)}
				</CardContent>

				{/* Pagination */}
				<TablePagination pagination={pagination} />
			</Card>
		</div>
	);
};

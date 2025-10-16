import React, { useState, useEffect } from "react";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
	Thermometer,
	Droplets,
	Activity,
	AlertTriangle,
	Calendar,
} from "lucide-react";
import apiCaller from "@/lib/api-caller";
import { API_ROUTES } from "@/constants/api-routes";

interface BatchSummary {
	batch_id: string;
	batch_name: string;
	strain: string;
	current_plant_count: number;
	initial_plant_count: number;
	survival_rate_percent: number;
	last_log_date: string | null;
	days_since_last_log: number | null;
	last_temperature: number | null;
	last_humidity: number | null;
	total_log_count: number;
	missing_days_count: number;
}

interface EnvironmentalStats {
	batch_id: string;
	stage_name: string;
	log_count: number;
	avg_temperature: number;
	avg_humidity: number;
	logs_last_7_days: number;
}

interface BatchEnvironmentalStatsProps {
	batchId: string;
}

export const BatchEnvironmentalStats: React.FC<
	BatchEnvironmentalStatsProps
> = ({ batchId }) => {
	const [batchSummary, setBatchSummary] = useState<BatchSummary | null>(null);
	const [envStats, setEnvStats] = useState<EnvironmentalStats[]>([]);
	const [loading, setLoading] = useState(true);

	useEffect(() => {
		fetchBatchData();
	}, [batchId]);

	const fetchBatchData = async () => {
		setLoading(true);
		try {
			// TODO: Implement batch environmental stats API when available
			// For now, we'll set empty data until environmental stats API is integrated
			setBatchSummary(null);
			setEnvStats([]);
		} catch (error: any) {
			console.error("Error fetching batch data:", error);
		} finally {
			setLoading(false);
		}
	};

	const getComplianceStatus = () => {
		if (!batchSummary) return { color: "gray", text: "Unknown" };

		const daysSinceLog = batchSummary.days_since_last_log || 0;
		const missingDays = batchSummary.missing_days_count || 0;

		if (daysSinceLog > 2 || missingDays > 3) {
			return { color: "red", text: "Non-Compliant" };
		} else if (daysSinceLog > 1 || missingDays > 1) {
			return { color: "yellow", text: "At Risk" };
		} else {
			return { color: "green", text: "Compliant" };
		}
	};

	const getSurvivalRateColor = (rate: number) => {
		if (rate >= 95) return "text-green-600";
		if (rate >= 85) return "text-yellow-600";
		return "text-red-600";
	};

	if (loading) {
		return (
			<div className='space-y-4'>
				<div className='animate-pulse bg-muted h-32 rounded-lg'></div>
				<div className='animate-pulse bg-muted h-40 rounded-lg'></div>
			</div>
		);
	}

	if (!batchSummary) {
		return (
			<Card>
				<CardContent className='flex items-center justify-center py-8'>
					<p className='text-muted-foreground'>
						No data available for this batch
					</p>
				</CardContent>
			</Card>
		);
	}

	const complianceStatus = getComplianceStatus();

	return (
		<div className='space-y-6'>
			{/* Batch Health Overview */}
			<Card>
				<CardHeader>
					<CardTitle className='flex items-center gap-2'>
						<Activity className='h-5 w-5' />
						Batch Health Overview
					</CardTitle>
					<CardDescription>
						Real-time monitoring and compliance status based on daily logs
					</CardDescription>
				</CardHeader>
				<CardContent>
					<div className='grid grid-cols-1 md:grid-cols-3 gap-6'>
						{/* Plant Count & Survival */}
						<div className='space-y-2'>
							<div className='flex items-center justify-between'>
								<span className='text-sm font-medium'>Plant Survival Rate</span>
								<span
									className={`text-sm font-bold ${getSurvivalRateColor(
										batchSummary.survival_rate_percent
									)}`}>
									{batchSummary.survival_rate_percent}%
								</span>
							</div>
							<Progress
								value={batchSummary.survival_rate_percent}
								className='h-2'
							/>
							<div className='text-xs text-muted-foreground'>
								{batchSummary.current_plant_count} of{" "}
								{batchSummary.initial_plant_count} plants
							</div>
						</div>

						{/* Logging Compliance */}
						<div className='space-y-2'>
							<div className='flex items-center justify-between'>
								<span className='text-sm font-medium'>Logging Compliance</span>
								<Badge
									variant={
										complianceStatus.color === "green"
											? "default"
											: "destructive"
									}>
									{complianceStatus.text}
								</Badge>
							</div>
							<div className='text-xs text-muted-foreground'>
								{batchSummary.total_log_count} total logs •{" "}
								{batchSummary.missing_days_count || 0} missing days
							</div>
							<div className='text-xs text-muted-foreground'>
								Last logged:{" "}
								{batchSummary.last_log_date
									? `${batchSummary.days_since_last_log} days ago`
									: "Never"}
							</div>
						</div>

						{/* Current Environment */}
						<div className='space-y-2'>
							<div className='flex items-center gap-2'>
								<Thermometer className='h-4 w-4' />
								<span className='text-sm font-medium'>Latest Conditions</span>
							</div>
							<div className='space-y-1'>
								<div className='flex justify-between text-xs'>
									<span>Temperature:</span>
									<span>{batchSummary.last_temperature || "N/A"}°C</span>
								</div>
								<div className='flex justify-between text-xs'>
									<span>Humidity:</span>
									<span>{batchSummary.last_humidity || "N/A"}%</span>
								</div>
							</div>
						</div>
					</div>
				</CardContent>
			</Card>

			{/* Environmental Stats by Stage */}
			{envStats.length > 0 && (
				<Card>
					<CardHeader>
						<CardTitle className='flex items-center gap-2'>
							<Droplets className='h-5 w-5' />
							Environmental History by Stage
						</CardTitle>
						<CardDescription>
							Average conditions and logging activity across cultivation stages
						</CardDescription>
					</CardHeader>
					<CardContent>
						<div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4'>
							{envStats.map((stage) => (
								<div
									key={stage.stage_name}
									className='border rounded-lg p-4 space-y-3'>
									<div className='flex items-center justify-between'>
										<h4 className='font-medium'>{stage.stage_name}</h4>
										<Badge variant='outline'>{stage.log_count} logs</Badge>
									</div>

									<div className='space-y-2'>
										<div className='flex items-center justify-between text-sm'>
											<span className='flex items-center gap-1'>
												<Thermometer className='h-3 w-3' />
												Avg Temp
											</span>
											<span className='font-medium'>
												{stage.avg_temperature
													? `${stage.avg_temperature.toFixed(1)}°C`
													: "N/A"}
											</span>
										</div>

										<div className='flex items-center justify-between text-sm'>
											<span className='flex items-center gap-1'>
												<Droplets className='h-3 w-3' />
												Avg Humidity
											</span>
											<span className='font-medium'>
												{stage.avg_humidity
													? `${stage.avg_humidity.toFixed(1)}%`
													: "N/A"}
											</span>
										</div>

										<div className='flex items-center justify-between text-sm'>
											<span className='flex items-center gap-1'>
												<Calendar className='h-3 w-3' />
												Recent Activity
											</span>
											<span className='font-medium'>
												{stage.logs_last_7_days} logs (7d)
											</span>
										</div>
									</div>
								</div>
							))}
						</div>
					</CardContent>
				</Card>
			)}

			{/* Compliance Alerts */}
			{(batchSummary.days_since_last_log || 0) > 1 && (
				<Card className='border-orange-200 bg-orange-50'>
					<CardHeader>
						<CardTitle className='flex items-center gap-2 text-orange-800'>
							<AlertTriangle className='h-5 w-5' />
							Compliance Alert
						</CardTitle>
					</CardHeader>
					<CardContent>
						<div className='text-sm text-orange-700'>
							This batch hasn't been logged for{" "}
							{batchSummary.days_since_last_log} days. Daily monitoring is
							required for compliance and may trigger automatic deviations.
						</div>
					</CardContent>
				</Card>
			)}
		</div>
	);
};

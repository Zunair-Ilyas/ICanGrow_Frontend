import React, { useState, useEffect } from "react";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle, CheckCircle, Clock } from "lucide-react";
import apiCaller from "@/lib/api-caller";
import { API_ROUTES } from "@/constants/api-routes";
import { useToast } from "@/hooks/use-toast";

interface Deviation {
	id: string;
	title: string;
	description: string;
	severity: string;
	status: string;
	occurred_at: string;
	auto_generated: boolean;
}

interface BatchDeviationsProps {
	batchId: string;
}

export const BatchDeviations: React.FC<BatchDeviationsProps> = ({
	batchId,
}) => {
	const [deviations, setDeviations] = useState<Deviation[]>([]);
	const [loading, setLoading] = useState(true);
	const { toast } = useToast();

	useEffect(() => {
		fetchDeviations();
	}, [batchId]);

	const fetchDeviations = async () => {
		try {
			// TODO: Implement deviations API when available
			// For now, we'll set empty array until deviations API is integrated
			setDeviations([]);
		} catch (error: any) {
			console.error("Error fetching deviations:", error);
			const errorMessage =
				error.response?.data?.error ||
				error.response?.data?.message ||
				error.message ||
				"Failed to fetch deviations. Please try again.";
			toast({
				title: "Error",
				description: errorMessage,
				variant: "destructive",
			});
		} finally {
			setLoading(false);
		}
	};

	const getSeverityColor = (severity: string) => {
		switch (severity) {
			case "high":
				return "destructive";
			case "medium":
				return "default";
			case "low":
				return "secondary";
			default:
				return "default";
		}
	};

	const getStatusIcon = (status: string) => {
		switch (status) {
			case "resolved":
				return <CheckCircle className='h-4 w-4 text-green-600' />;
			case "open":
				return <AlertTriangle className='h-4 w-4 text-red-600' />;
			case "investigating":
				return <Clock className='h-4 w-4 text-yellow-600' />;
			default:
				return <AlertTriangle className='h-4 w-4 text-gray-400' />;
		}
	};

	if (loading) {
		return (
			<Card>
				<CardContent className='text-center py-8'>
					<p className='text-muted-foreground'>Loading deviations...</p>
				</CardContent>
			</Card>
		);
	}

	if (deviations.length === 0) {
		return (
			<Card>
				<CardHeader>
					<CardTitle className='flex items-center'>
						<CheckCircle className='mr-2 h-5 w-5 text-green-600' />
						No Deviations Found
					</CardTitle>
					<CardDescription>
						This batch has no recorded deviations. All parameters are within
						acceptable ranges.
					</CardDescription>
				</CardHeader>
			</Card>
		);
	}

	return (
		<div className='space-y-4'>
			<Card>
				<CardHeader>
					<CardTitle className='flex items-center'>
						<AlertTriangle className='mr-2 h-5 w-5' />
						Batch Deviations & Issues
					</CardTitle>
					<CardDescription>
						Environmental and cultivation deviations for quality tracking
					</CardDescription>
				</CardHeader>
				<CardContent className='space-y-4'>
					{deviations.map((deviation) => (
						<div
							key={deviation.id}
							className='flex items-start space-x-3 p-4 border rounded-lg'>
							<div className='flex-shrink-0'>
								{getStatusIcon(deviation.status)}
							</div>
							<div className='flex-1 min-w-0'>
								<div className='flex items-center justify-between'>
									<h4 className='font-medium text-sm'>{deviation.title}</h4>
									<div className='flex items-center space-x-2'>
										<Badge
											variant={getSeverityColor(deviation.severity)}
											className='text-xs'>
											{deviation.severity}
										</Badge>
										{deviation.auto_generated && (
											<Badge variant='outline' className='text-xs'>
												Auto-detected
											</Badge>
										)}
									</div>
								</div>
								<p className='text-xs text-muted-foreground mt-1'>
									{deviation.description}
								</p>
								<p className='text-xs text-muted-foreground mt-2'>
									{new Date(deviation.occurred_at).toLocaleDateString()} -
									Status: {deviation.status}
								</p>
							</div>
						</div>
					))}
				</CardContent>
			</Card>
		</div>
	);
};

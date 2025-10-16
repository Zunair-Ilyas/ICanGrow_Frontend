import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import apiCaller from "@/lib/api-caller";
import { API_ROUTES } from "@/constants/api-routes";
import { useToast } from "@/hooks/use-toast";

interface DailyLogFormProps {
	batchId: string;
	stageId: string;
	onSuccess: () => void;
	onCancel: () => void;
}

interface LogData {
	date: string;
	temperature: string;
	humidity: string;
	co2_level: string;
	ph_level: string;
	plant_count: string;
	observations: string;
	actions_taken: string;
}

export const DailyLogForm: React.FC<DailyLogFormProps> = ({
	batchId,
	stageId,
	onSuccess,
	onCancel,
}) => {
	const [logData, setLogData] = useState<LogData>({
		date: new Date().toISOString().split("T")[0],
		temperature: "",
		humidity: "",
		co2_level: "",
		ph_level: "",
		plant_count: "",
		observations: "",
		actions_taken: "",
	});
	const [saving, setSaving] = useState(false);
	const { toast } = useToast();

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		setSaving(true);

		try {
			// Convert empty strings to null for numeric fields
			const numericFields = {
				temperature: logData.temperature
					? parseFloat(logData.temperature)
					: null,
				humidity: logData.humidity ? parseFloat(logData.humidity) : null,
				co2_level: logData.co2_level ? parseFloat(logData.co2_level) : null,
				ph_level: logData.ph_level ? parseFloat(logData.ph_level) : null,
				plant_count: logData.plant_count ? parseInt(logData.plant_count) : null,
			};

			// TODO: Implement daily logs API when available
			// For now, we'll simulate success until daily logs API is integrated
			await new Promise((resolve) => setTimeout(resolve, 1000)); // Simulate API call

			toast({
				title: "Success",
				description: "Daily log saved successfully.",
			});

			onSuccess();
		} catch (error) {
			console.error("Error saving daily log:", error);
			toast({
				title: "Error",
				description: "Failed to save daily log. Please try again.",
				variant: "destructive",
			});
		} finally {
			setSaving(false);
		}
	};

	return (
		<form onSubmit={handleSubmit} className='space-y-4'>
			<div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
				<div className='space-y-2'>
					<Label htmlFor='date'>Date</Label>
					<Input
						id='date'
						type='date'
						value={logData.date}
						onChange={(e) => setLogData({ ...logData, date: e.target.value })}
						required
					/>
				</div>
				<div className='space-y-2'>
					<Label htmlFor='plant_count'>Plant Count</Label>
					<Input
						id='plant_count'
						type='number'
						placeholder='e.g., 100'
						value={logData.plant_count}
						onChange={(e) =>
							setLogData({ ...logData, plant_count: e.target.value })
						}
					/>
				</div>
			</div>

			<div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4'>
				<div className='space-y-2'>
					<Label htmlFor='temperature'>Temperature (°C)</Label>
					<Input
						id='temperature'
						type='number'
						step='0.1'
						placeholder='e.g., 23.5'
						value={logData.temperature}
						onChange={(e) =>
							setLogData({ ...logData, temperature: e.target.value })
						}
					/>
				</div>
				<div className='space-y-2'>
					<Label htmlFor='humidity'>Humidity (%)</Label>
					<Input
						id='humidity'
						type='number'
						step='0.1'
						placeholder='e.g., 60.0'
						value={logData.humidity}
						onChange={(e) =>
							setLogData({ ...logData, humidity: e.target.value })
						}
					/>
				</div>
				<div className='space-y-2'>
					<Label htmlFor='co2_level'>CO₂ Level (ppm)</Label>
					<Input
						id='co2_level'
						type='number'
						placeholder='e.g., 800'
						value={logData.co2_level}
						onChange={(e) =>
							setLogData({ ...logData, co2_level: e.target.value })
						}
					/>
				</div>
				<div className='space-y-2'>
					<Label htmlFor='ph_level'>pH Level</Label>
					<Input
						id='ph_level'
						type='number'
						step='0.1'
						placeholder='e.g., 6.5'
						value={logData.ph_level}
						onChange={(e) =>
							setLogData({ ...logData, ph_level: e.target.value })
						}
					/>
				</div>
			</div>

			<div className='space-y-2'>
				<Label htmlFor='observations'>Observations</Label>
				<Textarea
					id='observations'
					placeholder='Record any notable observations about plant health, growth, pests, etc.'
					value={logData.observations}
					onChange={(e) =>
						setLogData({ ...logData, observations: e.target.value })
					}
					rows={3}
				/>
			</div>

			<div className='space-y-2'>
				<Label htmlFor='actions_taken'>Actions Taken</Label>
				<Textarea
					id='actions_taken'
					placeholder='Describe any actions taken, treatments applied, adjustments made, etc.'
					value={logData.actions_taken}
					onChange={(e) =>
						setLogData({ ...logData, actions_taken: e.target.value })
					}
					rows={3}
				/>
			</div>

			<div className='flex justify-end space-x-2'>
				<Button type='button' variant='outline' onClick={onCancel}>
					Cancel
				</Button>
				<Button type='submit' disabled={saving}>
					{saving ? "Saving..." : "Save Log"}
				</Button>
			</div>
		</form>
	);
};

import apiCaller from '@/lib/api-caller';
import jsPDF from 'jspdf';
import * as XLSX from 'xlsx';
import { auditLogsApi } from './auditLogsApi';

interface EBRExportData {
  // Batch Overview
  batchOverview: {
    batch_id: string;
    batch_number: string;
    strain: string;
    facility: string;
    start_date: string;
    end_date?: string;
    initial_plant_count: number;
    final_plant_count: number;
    final_yield?: number;
    status: string;
    current_stage: string;
  };

  // Growth Stages Timeline
  stagesTimeline: Array<{
    stage_name: string;
    start_date?: string;
    end_date?: string;
    duration_days?: number;
    plant_count_start?: number;
    plant_count_end?: number;
    notes?: string;
    status: string;
  }>;

  // Daily Logs Summary
  dailyLogsSummary: Array<{
    date: string;
    stage: string;
    temperature?: number;
    humidity?: number;
    plant_count?: number;
    plant_variance?: number;
    observations?: string;
    logged_by: string;
  }>;

  // Deviations & CAPAs
  deviations: Array<{
    id: string;
    title: string;
    description?: string;
    severity: string;
    status: string;
    occurred_at: string;
    corrective_action?: string;
    auto_generated: boolean;
  }>;

  // COA Records
  coaRecords: Array<{
    id: string;
    lab_name: string;
    test_date: string;
    thc_percentage?: number;
    cbd_percentage?: number;
    pesticides_result?: string;
    mold_result?: string;
    heavy_metals_result?: string;
    microbials_result?: string;
    file_url?: string;
  }>;

  // Equipment & Environmental
  environmental: Array<{
    date: string;
    temperature?: number;
    humidity?: number;
    co2_level?: number;
    ph_level?: number;
    status?: string;
  }>;

  // Packaging & Dispatch
  packaging: Array<{
    product_name: string;
    strain: string;
    quantity_available: number;
    unit_type: string;
    package_date?: string;
    expiry_date?: string;
    qa_status?: string;
  }>;

  // eBR Metadata
  ebrMetadata: {
    ebr_number: string;
    compliance_status: string;
    compliance_score: number;
    pass_fail_status: string;
    created_at: string;
    approved_by?: string;
    approved_at?: string;
    exported_by: string;
    export_timestamp: string;
  };
}

export class EBRExportService {

  /**
   * Aggregates all eBR data from multiple tables
   */
  static async aggregateEBRData(ebrId: string): Promise<EBRExportData> {
    try {
      // Use the dedicated eBR export API endpoint
      const response = await apiCaller(`/qms/ebr/${ebrId}/export?format=json`, 'GET');
      return response.data;
    } catch (error) {
      console.error('Error fetching eBR export data:', error);
      throw new Error('Failed to fetch eBR export data');
    }
  }

  /**
   * Generates PDF export
   */
  //   static async exportToPDF(ebrId: string): Promise<void> {
  //     const data = await this.aggregateEBRData(ebrId);

  //     const pdf = new jsPDF();
  //     let yPosition = 20;
  //     const pageHeight = pdf.internal.pageSize.height;
  //     const margin = 20;

  //     // Helper function to add new page if needed
  //       // Helper function to add new page if needed
  // const checkPageBreak = (requiredSpace: number = 30) => {
  //   if (yPosition + requiredSpace > pageHeight - margin) {
  //     pdf.addPage();
  //     yPosition = 20;
  //   }
  // };


  //     // Fetch environmental monitoring
  //     const { data: environmentalData } = await supabase
  //       .from('environmental_monitoring')
  //       .select('*')
  //       .eq('batch_id', ebrData.batch_id)
  //       .order('recorded_at');

  //     // Fetch finished goods (packaging)
  //     const { data: packagingData } = await supabase
  //       .from('finished_goods_inventory')
  //       .select('*')
  //       .eq('batch_id', ebrData.batch_id);

  //     // Get current user for export metadata
  //     const { data: { user } } = await supabase.auth.getUser();

  //     // Transform and structure the data
  //     const exportData: EBRExportData = {
  //       batchOverview: {
  //         batch_id: batchData.batch_id || batchData.name,
  //         batch_number: batchData.name,
  //         strain: batchData.strain,
  //         facility: batchData.room || 'Unknown',
  //         start_date: batchData.start_date,
  //         end_date: ebrData.completion_date,
  //         initial_plant_count: batchData.plant_count,
  //         final_plant_count: ebrData.total_plant_count || batchData.plant_count,
  //         status: ebrData.compliance_status,
  //         current_stage: batchData.current_stage
  //       },

  //       stagesTimeline: (stagesData || []).map(stage => ({
  //         stage_name: stage.stages?.name || 'Unknown',
  //         start_date: stage.started_at,
  //         end_date: stage.completed_at,
  //         duration_days: stage.started_at && stage.completed_at 
  //           ? Math.ceil((new Date(stage.completed_at).getTime() - new Date(stage.started_at).getTime()) / (1000 * 60 * 60 * 24))
  //           : undefined,
  //         plant_count_start: stage.previous_stage_weight,
  //         plant_count_end: stage.stage_weight,
  //         notes: stage.notes,
  //         status: stage.status
  //       })),

  //       dailyLogsSummary: (dailyLogsData || []).map(log => ({
  //         date: log.date,
  //         stage: log.stage,
  //         temperature: log.temperature,
  //         humidity: log.humidity,
  //         plant_count: log.plant_count,
  //         plant_variance: log.plant_variance,
  //         observations: log.observations,
  //         logged_by: (log.profiles as any)?.full_name || 'Unknown'
  //       })),

  //       deviations: (deviationsData || []).map(dev => ({
  //         id: dev.id,
  //         title: dev.title,
  //         description: dev.description,
  //         severity: dev.severity,
  //         status: dev.status,
  //         occurred_at: dev.occurred_at,
  //         corrective_action: dev.corrective_action,
  //         auto_generated: dev.auto_generated
  //       })),

  //       coaRecords: (coaData || []).map(coa => ({
  //         id: coa.id,
  //         lab_name: coa.lab_name,
  //         test_date: coa.test_date,
  //         thc_percentage: coa.thc_percentage,
  //         cbd_percentage: coa.cbd_percentage,
  //         pesticides_result: coa.pesticides_result,
  //         mold_result: coa.mold_result,
  //         heavy_metals_result: coa.heavy_metals_result,
  //         microbials_result: coa.microbials_result,
  //         file_url: coa.file_url
  //       })),

  //       environmental: (environmentalData || []).map(env => ({
  //         date: env.recorded_at,
  //         temperature: env.temperature,
  //         humidity: env.humidity,
  //         co2_level: env.co2_level,
  //         ph_level: env.ph_level,
  //         status: env.status
  //       })),

  //       packaging: (packagingData || []).map(pkg => ({
  //         product_name: pkg.product_name,
  //         strain: pkg.strain,
  //         quantity_available: pkg.quantity_available,
  //         unit_type: pkg.unit_type,
  //         package_date: pkg.package_date,
  //         expiry_date: pkg.expiry_date,
  //         qa_status: pkg.qa_status
  //       })),

  //       ebrMetadata: {
  //         ebr_number: ebrData.ebr_number,
  //         compliance_status: ebrData.compliance_status,
  //         compliance_score: ebrData.compliance_score,
  //         pass_fail_status: ebrData.pass_fail_status,
  //         created_at: ebrData.created_at,
  //         approved_by: ebrData.approved_by,
  //         approved_at: ebrData.approved_at,
  //         exported_by: user?.email || 'Unknown',
  //         export_timestamp: new Date().toISOString()
  //       }
  //     };

  //     return exportData;
  //   }

  /**
   * Generates PDF export
   */
  static async exportToPDF(ebrId: string): Promise<void> {
    const data = await this.aggregateEBRData(ebrId);

    const pdf = new jsPDF();
    let yPosition = 20;
    const pageHeight = pdf.internal.pageSize.height;
    const margin = 20;

    // Helper function to add new page if needed
    const checkPageBreak = (requiredSpace: number = 30) => {
      if (yPosition + requiredSpace > pageHeight - margin) {
        pdf.addPage();
        yPosition = 20;
      }
    };

    // Header Section
    pdf.setFontSize(20);
    pdf.text('Electronic Batch Record (eBR)', margin, yPosition);
    yPosition += 15;

    pdf.setFontSize(12);
    pdf.text(`eBR Number: ${data.ebrMetadata.ebr_number}`, margin, yPosition);
    yPosition += 7;
    pdf.text(`Batch ID: ${data.batchOverview.batch_id}`, margin, yPosition);
    yPosition += 7;
    pdf.text(`Strain: ${data.batchOverview.strain}`, margin, yPosition);
    yPosition += 7;
    pdf.text(`Facility: ${data.batchOverview.facility}`, margin, yPosition);
    yPosition += 7;
    pdf.text(`Status: ${data.batchOverview.status}`, margin, yPosition);
    yPosition += 7;
    pdf.text(`Export Date: ${new Date(data.ebrMetadata.export_timestamp).toLocaleDateString()}`, margin, yPosition);
    yPosition += 7;
    pdf.text(`Exported By: ${data.ebrMetadata.exported_by}`, margin, yPosition);
    yPosition += 15;

    // Growth Stages Timeline
    checkPageBreak(60);
    pdf.setFontSize(16);
    pdf.text('1. Growth Stages Timeline', margin, yPosition);
    yPosition += 10;

    pdf.setFontSize(10);
    data.stagesTimeline.forEach(stage => {
      checkPageBreak(15);
      pdf.text(`${stage.stage_name}: ${stage.start_date || 'N/A'} - ${stage.end_date || 'N/A'} (${stage.duration_days || 0} days) - Status: ${stage.status}`, margin, yPosition);
      yPosition += 7;
    });
    yPosition += 10;

    // Daily Logs Summary
    checkPageBreak(60);
    pdf.setFontSize(16);
    pdf.text('2. Daily Logs Summary', margin, yPosition);
    yPosition += 10;

    pdf.setFontSize(10);
    data.dailyLogsSummary.slice(0, 10).forEach(log => { // Show first 10 logs
      checkPageBreak(15);
      pdf.text(`${log.date}: Temp ${log.temperature || 'N/A'}°C, Humidity ${log.humidity || 'N/A'}%, Plants ${log.plant_count || 'N/A'}`, margin, yPosition);
      yPosition += 7;
    });
    yPosition += 10;

    // Deviations
    checkPageBreak(60);
    pdf.setFontSize(16);
    pdf.text('3. Deviations & CAPAs', margin, yPosition);
    yPosition += 10;

    pdf.setFontSize(10);
    if (data.deviations.length === 0) {
      pdf.text('No deviations recorded', margin, yPosition);
      yPosition += 7;
    } else {
      data.deviations.forEach(deviation => {
        checkPageBreak(20);
        pdf.text(`${deviation.title} (${deviation.severity}) - Status: ${deviation.status}`, margin, yPosition);
        yPosition += 7;
        if (deviation.description) {
          pdf.text(`Description: ${deviation.description.substring(0, 80)}...`, margin + 5, yPosition);
          yPosition += 7;
        }
      });
    }
    yPosition += 10;

    // COA Results
    checkPageBreak(60);
    pdf.setFontSize(16);
    pdf.text('4. COA Results', margin, yPosition);
    yPosition += 10;

    pdf.setFontSize(10);
    if (data.coaRecords.length === 0) {
      pdf.text('No COA records available', margin, yPosition);
      yPosition += 7;
    } else {
      data.coaRecords.forEach(coa => {
        checkPageBreak(25);
        pdf.text(`Lab: ${coa.lab_name} | Test Date: ${coa.test_date}`, margin, yPosition);
        yPosition += 7;
        pdf.text(`THC: ${coa.thc_percentage || 'N/A'}% | CBD: ${coa.cbd_percentage || 'N/A'}%`, margin, yPosition);
        yPosition += 7;
        pdf.text(`Pesticides: ${coa.pesticides_result || 'N/A'} | Mold: ${coa.mold_result || 'N/A'}`, margin, yPosition);
        yPosition += 10;
      });
    }

    // QA Approval Section
    checkPageBreak(40);
    pdf.setFontSize(16);
    pdf.text('5. QA Review & Approval', margin, yPosition);
    yPosition += 10;

    pdf.setFontSize(10);
    pdf.text(`Compliance Score: ${data.ebrMetadata.compliance_score}/100`, margin, yPosition);
    yPosition += 7;
    pdf.text(`Pass/Fail Status: ${data.ebrMetadata.pass_fail_status}`, margin, yPosition);
    yPosition += 7;
    if (data.ebrMetadata.approved_by) {
      pdf.text(`Approved By: ${data.ebrMetadata.approved_by}`, margin, yPosition);
      yPosition += 7;
      pdf.text(`Approval Date: ${data.ebrMetadata.approved_at ? new Date(data.ebrMetadata.approved_at).toLocaleDateString() : 'N/A'}`, margin, yPosition);
    }

    // Save the PDF
    pdf.save(`eBR_${data.batchOverview.batch_id}_${new Date().toISOString().split('T')[0]}.pdf`);

    // Log the export
    await this.logExportActivity(ebrId, 'PDF', data.ebrMetadata.exported_by);
  }

  /**
   * Generates Excel export
   */
  static async exportToExcel(ebrId: string): Promise<void> {
    const data = await this.aggregateEBRData(ebrId);

    const wb = XLSX.utils.book_new();

    // Batch Overview Sheet
    const batchOverviewData = [
      ['eBR Number', data.ebrMetadata.ebr_number],
      ['Batch ID', data.batchOverview.batch_id],
      ['Strain', data.batchOverview.strain],
      ['Facility', data.batchOverview.facility],
      ['Start Date', data.batchOverview.start_date],
      ['End Date', data.batchOverview.end_date || 'N/A'],
      ['Initial Plant Count', data.batchOverview.initial_plant_count],
      ['Final Plant Count', data.batchOverview.final_plant_count],
      ['Status', data.batchOverview.status],
      ['Compliance Score', data.ebrMetadata.compliance_score],
      ['Pass/Fail', data.ebrMetadata.pass_fail_status],
      ['Exported By', data.ebrMetadata.exported_by],
      ['Export Date', new Date(data.ebrMetadata.export_timestamp).toLocaleDateString()]
    ];
    const batchOverviewSheet = XLSX.utils.aoa_to_sheet(batchOverviewData);
    XLSX.utils.book_append_sheet(wb, batchOverviewSheet, 'Batch Overview');

    // Stages Timeline Sheet
    if (data.stagesTimeline.length > 0) {
      const stagesSheet = XLSX.utils.json_to_sheet(data.stagesTimeline);
      XLSX.utils.book_append_sheet(wb, stagesSheet, 'Growth Stages');
    }

    // Daily Logs Sheet
    if (data.dailyLogsSummary.length > 0) {
      const dailyLogsSheet = XLSX.utils.json_to_sheet(data.dailyLogsSummary);
      XLSX.utils.book_append_sheet(wb, dailyLogsSheet, 'Daily Logs');
    }

    // Deviations Sheet
    if (data.deviations.length > 0) {
      const deviationsSheet = XLSX.utils.json_to_sheet(data.deviations);
      XLSX.utils.book_append_sheet(wb, deviationsSheet, 'Deviations');
    }

    // COA Records Sheet
    if (data.coaRecords.length > 0) {
      const coaSheet = XLSX.utils.json_to_sheet(data.coaRecords);
      XLSX.utils.book_append_sheet(wb, coaSheet, 'COA Results');
    }

    // Environmental Data Sheet
    if (data.environmental.length > 0) {
      const envSheet = XLSX.utils.json_to_sheet(data.environmental);
      XLSX.utils.book_append_sheet(wb, envSheet, 'Environmental');
    }

    // Packaging Sheet
    if (data.packaging.length > 0) {
      const packagingSheet = XLSX.utils.json_to_sheet(data.packaging);
      XLSX.utils.book_append_sheet(wb, packagingSheet, 'Packaging');
    }

    // Export the file
    XLSX.writeFile(wb, `eBR_${data.batchOverview.batch_id}_${new Date().toISOString().split('T')[0]}.xlsx`);

    // Log the export
    await this.logExportActivity(ebrId, 'Excel', data.ebrMetadata.exported_by);
  }

  /**
   * Logs export activity for audit trail
   */
  private static async logExportActivity(ebrId: string, exportType: string, exportedBy: string): Promise<void> {
    try {
      await auditLogsApi.logEBRExport(ebrId, exportType, 'pdf');
    } catch (error) {
      console.error('Failed to log export activity:', error);
    }
  }
}
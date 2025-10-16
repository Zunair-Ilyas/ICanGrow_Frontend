import jsPDF from 'jspdf';
import { auditLogsApi } from './auditLogsApi';

interface DeliveryNoteData {
  dispatch: {
    dispatch_number: string;
    created_at: string;
    confirmed_at: string | null;
    carrier: string | null;
    driver_name: string | null;
    vehicle_info: string | null;
    license_plate: string | null;
    notes: string | null;
  };
  client: {
    name: string;
    company: string;
    license_number: string;
    address: string | null;
    phone: string | null;
  };
  items: Array<{
    lot_code: string;
    product_name: string;
    strain: string;
    quantity: number;
    unit_of_measure: string;
    expiry_date: string | null;
    coa_reference: string | null;
  }>;
  metadata: {
    generated_at: string;
    generated_by: string;
  };
}

export class DeliveryNoteService {
  
  /**
   * Aggregates dispatch data for delivery note
   */
  static async aggregateDeliveryNoteData(dispatchId: string): Promise<DeliveryNoteData> {
    try {
      // Fetch dispatch with client and items
      const { data: dispatchData, error: dispatchError } = await supabase
        .from('dispatches')
        .select(`
          *,
          clients (
            name,
            company,
            license_number,
            address,
            phone
          ),
          dispatch_items (
            id,
            lot_id,
            quantity,
            unit_of_measure,
            inventory_lots (
              lot_code,
              product_name,
              strain,
              expiry_date
            )
          )
        `)
        .eq('id', dispatchId)
        .single();

      if (dispatchError) {
        console.error('Error fetching dispatch data:', dispatchError);
        throw new Error(`Failed to fetch dispatch data: ${dispatchError.message}`);
      }

      if (!dispatchData) {
        throw new Error('Dispatch not found');
      }

      // Validate required data structure
      if (!dispatchData.clients) {
        throw new Error('Client information not found for dispatch');
      }

      if (!dispatchData.dispatch_items || dispatchData.dispatch_items.length === 0) {
        throw new Error('No items found for dispatch');
      }

      // Get COA references for each lot
      const lotIds = dispatchData.dispatch_items.map((item: any) => item.lot_id);
      const { data: coaData, error: coaError } = await supabase
        .from('coa_records')
        .select('batch_id, lab_name, test_date')
        .in('batch_id', lotIds);

      if (coaError) {
        console.warn('Error fetching COA data:', coaError);
        // Don't throw error for COA data, just log warning
      }

      // Get current user for metadata
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      
      if (userError) {
        console.warn('Error fetching user data:', userError);
      }

      // Transform data
      const deliveryNoteData: DeliveryNoteData = {
        dispatch: {
          dispatch_number: dispatchData.dispatch_number,
          created_at: dispatchData.created_at,
          confirmed_at: dispatchData.confirmed_at,
          carrier: dispatchData.carrier,
          driver_name: dispatchData.driver_name,
          vehicle_info: dispatchData.vehicle_info,
          license_plate: dispatchData.license_plate,
          notes: dispatchData.notes,
        },
        client: {
          name: dispatchData.clients.name,
          company: dispatchData.clients.company,
          license_number: dispatchData.clients.license_number,
          address: dispatchData.clients.address,
          phone: dispatchData.clients.phone,
        },
        items: dispatchData.dispatch_items.map((item: any) => {
          const coaRef = coaData?.find(coa => coa.batch_id === item.lot_id);
          
          // Ensure inventory_lots data exists
          if (!item.inventory_lots) {
            console.warn(`Inventory lot data missing for item ${item.id}`);
            return {
              lot_code: 'N/A',
              product_name: 'Unknown Product',
              strain: 'Unknown',
              quantity: item.quantity,
              unit_of_measure: item.unit_of_measure,
              expiry_date: null,
              coa_reference: null,
            };
          }
          
          return {
            lot_code: item.inventory_lots.lot_code,
            product_name: item.inventory_lots.product_name,
            strain: item.inventory_lots.strain,
            quantity: item.quantity,
            unit_of_measure: item.unit_of_measure,
            expiry_date: item.inventory_lots.expiry_date,
            coa_reference: coaRef ? `${coaRef.lab_name} - ${coaRef.test_date}` : null,
          };
        }),
        metadata: {
          generated_at: new Date().toISOString(),
          generated_by: user?.email || 'System User',
        },
      };

      return deliveryNoteData;
    } catch (error) {
      console.error('Error aggregating delivery note data:', error);
      throw error;
    }
  }

  /**
   * Generates PDF delivery note
   */
  static async generateDeliveryNotePDF(dispatchId: string): Promise<void> {
    const data = await this.aggregateDeliveryNoteData(dispatchId);
    
    const pdf = new jsPDF();
    let yPosition = 20;
    const pageHeight = pdf.internal.pageSize.height;
    const margin = 20;
    const pageWidth = pdf.internal.pageSize.width;

    // Helper function to add new page if needed
    const checkPageBreak = (requiredSpace: number = 30) => {
      if (yPosition + requiredSpace > pageHeight - margin) {
        pdf.addPage();
        yPosition = 20;
      }
    };

    // Header Section
    pdf.setFontSize(24);
    pdf.text('DELIVERY NOTE', pageWidth / 2, yPosition, { align: 'center' });
    yPosition += 20;

    // Dispatch Information
    pdf.setFontSize(14);
    pdf.text('Dispatch Information', margin, yPosition);
    yPosition += 10;

    pdf.setFontSize(11);
    pdf.text(`Dispatch Number: ${data.dispatch.dispatch_number}`, margin, yPosition);
    yPosition += 7;
    pdf.text(`Date: ${new Date(data.dispatch.created_at).toLocaleDateString()}`, margin, yPosition);
    yPosition += 7;
    if (data.dispatch.confirmed_at) {
      pdf.text(`Confirmed: ${new Date(data.dispatch.confirmed_at).toLocaleDateString()}`, margin, yPosition);
      yPosition += 7;
    }
    yPosition += 10;

    // Client Information
    pdf.setFontSize(14);
    pdf.text('Client Information', margin, yPosition);
    yPosition += 10;

    pdf.setFontSize(11);
    pdf.text(`Company: ${data.client.company}`, margin, yPosition);
    yPosition += 7;
    pdf.text(`Contact: ${data.client.name}`, margin, yPosition);
    yPosition += 7;
    pdf.text(`License: ${data.client.license_number}`, margin, yPosition);
    yPosition += 7;
    if (data.client.address) {
      pdf.text(`Address: ${data.client.address}`, margin, yPosition);
      yPosition += 7;
    }
    if (data.client.phone) {
      pdf.text(`Phone: ${data.client.phone}`, margin, yPosition);
      yPosition += 7;
    }
    yPosition += 10;

    // Transport Information
    if (data.dispatch.carrier || data.dispatch.driver_name) {
      pdf.setFontSize(14);
      pdf.text('Transport Information', margin, yPosition);
      yPosition += 10;

      pdf.setFontSize(11);
      if (data.dispatch.carrier) {
        pdf.text(`Carrier: ${data.dispatch.carrier}`, margin, yPosition);
        yPosition += 7;
      }
      if (data.dispatch.driver_name) {
        pdf.text(`Driver: ${data.dispatch.driver_name}`, margin, yPosition);
        yPosition += 7;
      }
      if (data.dispatch.vehicle_info) {
        pdf.text(`Vehicle: ${data.dispatch.vehicle_info}`, margin, yPosition);
        yPosition += 7;
      }
      if (data.dispatch.license_plate) {
        pdf.text(`License Plate: ${data.dispatch.license_plate}`, margin, yPosition);
        yPosition += 7;
      }
      yPosition += 10;
    }

    // Items Table
    checkPageBreak(50);
    pdf.setFontSize(14);
    pdf.text('Items', margin, yPosition);
    yPosition += 15;

    // Table headers - adjusted column widths to fit page better
    pdf.setFontSize(10);
    const headers = ['Lot Code', 'Product', 'Strain', 'Qty', 'UoM', 'Expiry', 'COA Ref'];
    const availableWidth = pageWidth - (2 * margin);
    const colWidths = [
      availableWidth * 0.15, // Lot Code - 15%
      availableWidth * 0.25, // Product - 25%
      availableWidth * 0.15, // Strain - 15%
      availableWidth * 0.10, // Quantity - 10%
      availableWidth * 0.08, // UoM - 8%
      availableWidth * 0.12, // Expiry - 12%
      availableWidth * 0.15  // COA Ref - 15%
    ];
    let xPosition = margin;

    // Draw header row
    pdf.setFont(undefined, 'bold');
    headers.forEach((header, index) => {
      pdf.text(header, xPosition, yPosition);
      xPosition += colWidths[index];
    });
    yPosition += 7;

    // Draw line under headers
    pdf.line(margin, yPosition, pageWidth - margin, yPosition);
    yPosition += 5;

    // Draw items
    pdf.setFont(undefined, 'normal');
    data.items.forEach((item) => {
      checkPageBreak(15);
      xPosition = margin;

      // Calculate text limits based on column widths (roughly 2.5 chars per mm)
      const charLimits = colWidths.map(width => Math.floor(width / 2.5));
      
      const values = [
        item.lot_code.length > charLimits[0] ? item.lot_code.substring(0, charLimits[0] - 3) + '...' : item.lot_code,
        item.product_name.length > charLimits[1] ? item.product_name.substring(0, charLimits[1] - 3) + '...' : item.product_name,
        item.strain.length > charLimits[2] ? item.strain.substring(0, charLimits[2] - 3) + '...' : item.strain,
        item.quantity.toString(),
        item.unit_of_measure,
        item.expiry_date ? new Date(item.expiry_date).toLocaleDateString() : 'N/A',
        item.coa_reference ? (item.coa_reference.length > charLimits[6] ? item.coa_reference.substring(0, charLimits[6] - 3) + '...' : item.coa_reference) : 'N/A'
      ];

      values.forEach((value, index) => {
        pdf.text(value, xPosition, yPosition);
        xPosition += colWidths[index];
      });
      yPosition += 7;
    });

    yPosition += 15;

    // Totals
    checkPageBreak(30);
    pdf.setFont(undefined, 'bold');
    pdf.text(`Total Items: ${data.items.length}`, margin, yPosition);
    yPosition += 7;
    pdf.text(`Total Quantity: ${data.items.reduce((sum, item) => sum + item.quantity, 0)} units`, margin, yPosition);
    yPosition += 20;

    // Signature Section
    checkPageBreak(60);
    pdf.setFontSize(14);
    pdf.text('Signatures', margin, yPosition);
    yPosition += 15;

    pdf.setFontSize(11);
    pdf.setFont(undefined, 'normal');
    
    // QA Signature
    pdf.text('QA Authorized by:', margin, yPosition);
    pdf.line(margin + 60, yPosition, margin + 140, yPosition);
    pdf.text('Date:', margin + 150, yPosition);
    pdf.line(margin + 165, yPosition, margin + 200, yPosition);
    yPosition += 20;

    // Client Signature
    pdf.text('Received by:', margin, yPosition);
    pdf.line(margin + 60, yPosition, margin + 140, yPosition);
    pdf.text('Date:', margin + 150, yPosition);
    pdf.line(margin + 165, yPosition, margin + 200, yPosition);
    yPosition += 20;

    // Notes
    if (data.dispatch.notes) {
      checkPageBreak(30);
      pdf.setFontSize(12);
      pdf.text('Notes:', margin, yPosition);
      yPosition += 10;
      pdf.setFontSize(10);
      const noteLines = pdf.splitTextToSize(data.dispatch.notes, pageWidth - 2 * margin);
      pdf.text(noteLines, margin, yPosition);
    }

    // Footer
    const footerY = pageHeight - 20;
    pdf.setFontSize(8);
    pdf.text(`Generated: ${new Date(data.metadata.generated_at).toLocaleString()}`, margin, footerY);
    pdf.text(`By: ${data.metadata.generated_by}`, pageWidth - margin - 50, footerY);

    // Save the PDF
    pdf.save(`Delivery_Note_${data.dispatch.dispatch_number}_${new Date().toISOString().split('T')[0]}.pdf`);

    // Log the export
    await this.logDeliveryNoteGeneration(dispatchId, data.metadata.generated_by);
  }

  /**
   * Logs delivery note generation for audit trail
   */
  private static async logDeliveryNoteGeneration(dispatchId: string, generatedBy: string): Promise<void> {
    try {
      await auditLogsApi.logDeliveryNoteGeneration(dispatchId, 'pdf');
    } catch (error) {
      console.error('Failed to log delivery note generation:', error);
    }
  }
}
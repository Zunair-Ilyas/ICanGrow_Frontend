import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { PurchaseOrdersService, PurchaseOrder, PurchaseOrderItem, SuppliersService, Supplier } from '@/services';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Plus, Search, MoreHorizontal, FileText, CheckCircle, Truck, Edit, Eye, Calendar, Mail } from 'lucide-react';
import { toast } from '@/hooks/use-toast';

interface POItem {
  id: string;
  product_name: string;
  description: string;
  quantity: number;
  unit_price: number;
  total_price: number;
  unit_of_measure: string;
}

const PurchaseOrders = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [supplierFilter, setSupplierFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [selectedPO, setSelectedPO] = useState<string | null>(null);
  const [createDialog, setCreateDialog] = useState(false);
  const [editDialog, setEditDialog] = useState(false);
  const [formData, setFormData] = useState({
    supplier_id: '',
    expected_delivery_date: '',
    priority: 'medium',
    delivery_address: '',
    delivery_instructions: '',
    payment_terms: '',
    notes: '',
  });
  const [items, setItems] = useState<Omit<POItem, 'id'>[]>([
    { product_name: '', description: '', quantity: 1, unit_price: 0, total_price: 0, unit_of_measure: 'units' }
  ]);

  // Dummy purchase orders data for demonstration
  const dummyPurchaseOrders: PurchaseOrder[] = [
    {
      id: '6ba7b810-9dad-11d1-80b4-00c04fd430c1',
      po_number: 'PO-000001',
      supplier_id: '550e8400-e29b-41d4-a716-446655440001',
      status: 'pending',
      total_amount: 15750.00,
      subtotal: 13695.65,
      vat_amount: 2054.35,
      vat_percentage: 15,
      expected_delivery_date: '2024-09-15',
      fulfilled_at: null,
      approved_by: null,
      approval_date: null,
      priority: 'high',
      delivery_address: '123 Main St, Toronto, ON M5V 3A8',
      delivery_instructions: 'Call reception when arriving. Delivery dock B.',
      payment_terms: 'Net 30',
      notes: 'Urgent order for new grow room setup',
      created_at: '2024-09-01T09:00:00Z',
      created_by: 'user-001'
    },
    {
      id: '6ba7b810-9dad-11d1-80b4-00c04fd430c2', 
      po_number: 'PO-000002',
      supplier_id: '550e8400-e29b-41d4-a716-446655440002',
      status: 'approved',
      total_amount: 5462.50,
      subtotal: 4750.00,
      vat_amount: 712.50,
      vat_percentage: 15,
      expected_delivery_date: '2024-09-10',
      fulfilled_at: null,
      approved_by: 'admin-001',
      approval_date: '2024-09-02',
      priority: 'medium',
      delivery_address: '123 Main St, Toronto, ON M5V 3A8',
      delivery_instructions: 'Standard delivery to warehouse entrance.',
      payment_terms: 'Net 15',
      notes: 'Monthly nutrient supply order',
      created_at: '2024-08-30T14:15:00Z',
      created_by: 'user-002'
    },
    {
      id: '6ba7b810-9dad-11d1-80b4-00c04fd430c3',
      po_number: 'PO-000003', 
      supplier_id: '550e8400-e29b-41d4-a716-446655440004',
      status: 'delivered',
      total_amount: 920.00,
      subtotal: 800.00,
      vat_amount: 120.00,
      vat_percentage: 15,
      expected_delivery_date: '2024-08-25',
      fulfilled_at: '2024-08-25T16:30:00Z',
      approved_by: 'admin-001',
      approval_date: '2024-08-22',
      priority: 'low',
      delivery_address: '123 Main St, Toronto, ON M5V 3A8',
      delivery_instructions: 'Leave with security if no one available.',
      payment_terms: 'Net 30',
      notes: 'Cleaning supplies for monthly restock',
      created_at: '2024-08-20T11:45:00Z',
      created_by: 'user-003'
    },
    {
      id: '6ba7b810-9dad-11d1-80b4-00c04fd430c4',
      po_number: 'PO-000004',
      supplier_id: '550e8400-e29b-41d4-a716-446655440003',
      status: 'cancelled',
      total_amount: 2875.00,
      subtotal: 2500.00,
      vat_amount: 375.00,
      vat_percentage: 15,
      expected_delivery_date: '2024-09-05',
      fulfilled_at: null,
      approved_by: null,
      approval_date: null,
      priority: 'medium',
      delivery_address: '123 Main St, Toronto, ON M5V 3A8',
      delivery_instructions: 'Call 24h before delivery.',
      payment_terms: 'COD',
      notes: 'Cancelled due to supplier quality issues',
      created_at: '2024-08-28T10:20:00Z',
      created_by: 'user-001'
    }
  ];

  // Dummy suppliers data for demonstration
  const dummySuppliers: Supplier[] = [
    {
      id: '550e8400-e29b-41d4-a716-446655440001',
      name: 'GrowTech Equipment Ltd',
      email: 'orders@growtech.com',
      phone: '+1-555-0101',
      approval_status: 'approved',
      supplier_type: 'equipment'
    },
    {
      id: '550e8400-e29b-41d4-a716-446655440002',
      name: 'Green Nutrients Inc',
      email: 'sales@greennutrients.com',
      phone: '+1-555-0102', 
      approval_status: 'approved',
      supplier_type: 'nutrients'
    },
    {
      id: '550e8400-e29b-41d4-a716-446655440003',
      name: 'Pacific Packaging Solutions',
      email: 'info@pacificpackaging.com',
      phone: '+1-555-0103',
      approval_status: 'pending',
      supplier_type: 'packaging'
    },
    {
      id: '550e8400-e29b-41d4-a716-446655440004',
      name: 'CleanCare Services',
      email: 'support@cleancare.com',
      phone: '+1-555-0104',
      approval_status: 'approved',
      supplier_type: 'services'
    }
  ];

  // Fetch purchase orders
  const purchaseOrdersService = new PurchaseOrdersService();
  const { data: purchaseOrders = [], isLoading, refetch } = useQuery({
    queryKey: ['purchase-orders'],
    queryFn: async () => {
      try {
        const response = await purchaseOrdersService.getPurchaseOrders({ limit: 50 });
        return response.data;
      } catch (error) {
        console.error('Error fetching purchase orders:', error);
        return [];
      }
    },
  });

  // Fetch suppliers for dropdown
  const suppliersService = new SuppliersService();
  const { data: suppliers = [] } = useQuery({
    queryKey: ['suppliers-approved'],
    queryFn: async () => {
      try {
        const response = await suppliersService.getSuppliers({
          approval_status: 'approved',
          status: 'active',
          limit: 100
        });
        return response.data;
      } catch (error) {
        console.error('Error fetching suppliers:', error);
        // Fallback to dummy data
        const fallbackSuppliers = dummySuppliers.filter(s => s.approval_status === 'approved');
        return fallbackSuppliers;
      }
    },
  });

  // Fetch PO details for selected PO
  const { data: poDetail } = useQuery({
    queryKey: ['po-detail', selectedPO],
    queryFn: async () => {
      if (!selectedPO) return null;
      
      try {
        const response = await purchaseOrdersService.getPurchaseOrderById(selectedPO);
        return response;
      } catch (error) {
        console.error('Error fetching PO details:', error);
        return null;
      }
    },
    enabled: !!selectedPO,
  });

  // Filter purchase orders
  const filteredPOs = purchaseOrders.filter((po) => {
    const matchesSearch = po.po_number.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || po.status === statusFilter;
    const matchesSupplier = supplierFilter === 'all' || po.supplier_id === supplierFilter;
    const matchesPriority = priorityFilter === 'all' || po.priority === priorityFilter;

    return matchesSearch && matchesStatus && matchesSupplier && matchesPriority;
  });

  // Calculate totals for items
  const calculateTotals = () => {
    const subtotal = items.reduce((sum, item) => sum + item.total_price, 0);
    const vatAmount = subtotal * (15 / 100); // 15% VAT
    const total = subtotal + vatAmount;
    return { subtotal, vatAmount, total };
  };

  // Handle item changes
  const updateItem = (index: number, field: keyof Omit<POItem, 'id'>, value: any) => {
    const updatedItems = [...items];
    updatedItems[index] = { ...updatedItems[index], [field]: value };
    
    // Recalculate total price for this item
    if (field === 'quantity' || field === 'unit_price') {
      updatedItems[index].total_price = updatedItems[index].quantity * updatedItems[index].unit_price;
    }
    
    setItems(updatedItems);
  };

  // Add new item row
  const addItem = () => {
    setItems([...items, { 
      product_name: '', 
      description: '', 
      quantity: 1, 
      unit_price: 0, 
      total_price: 0, 
      unit_of_measure: 'units' 
    }]);
  };

  // Remove item row
  const removeItem = (index: number) => {
    if (items.length > 1) {
      setItems(items.filter((_, i) => i !== index));
    }
  };

  // Handle create PO
  const handleCreatePO = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.supplier_id) {
      toast({ title: 'Error', description: 'Please select a supplier', variant: 'destructive' });
      return;
    }

    if (items.some(item => !item.product_name || item.quantity <= 0 || item.unit_price <= 0)) {
      toast({ title: 'Error', description: 'Please fill all item details with valid quantities and prices', variant: 'destructive' });
      return;
    }

    try {
      const { subtotal, vatAmount, total } = calculateTotals();

      // Prepare PO data for API
      const poData = {
        po: {
          po_number: formData.po_number,
          supplier_id: formData.supplier_id,
          status: 'pending' as const,
          priority: formData.priority as 'low' | 'medium' | 'high',
          total_amount: total,
          currency: 'USD',
          expected_delivery_date: formData.expected_delivery_date,
          notes: formData.notes
        },
        items: items.map(item => ({
          product_name: item.product_name,
          description: item.description || '',
          quantity: item.quantity,
          unit_price: item.unit_price,
          total_price: item.quantity * item.unit_price,
          unit_of_measure: item.unit_of_measure
        }))
      };

      // Create PO using API
      await purchaseOrdersService.createPurchaseOrder(poData);

      toast({ title: 'Success', description: 'Purchase order created successfully' });
      setCreateDialog(false);
      resetForm();
      refetch();
    } catch (error) {
      console.error('Error creating PO:', error);
      toast({ title: 'Error', description: 'Failed to create purchase order', variant: 'destructive' });
    }
  };

  // Handle approve PO
  const handleApprovePO = async (poId: string) => {
    try {
      // Approve PO using API
      await purchaseOrdersService.approvePurchaseOrder(poId);

      toast({ title: 'Success', description: 'Purchase order approved successfully' });
      refetch();
    } catch (error) {
      console.error('Error approving PO:', error);
      toast({ title: 'Error', description: 'Failed to approve purchase order', variant: 'destructive' });
    }
  };

  // Handle mark as delivered
  const handleMarkDelivered = async (poId: string) => {
    try {
      // Mark PO as delivered using API
      await purchaseOrdersService.deliverPurchaseOrder(poId);

      toast({ title: 'Success', description: 'Purchase order marked as delivered' });
      refetch();
    } catch (error) {
      console.error('Error updating PO status:', error);
      toast({ title: 'Error', description: 'Failed to update purchase order status', variant: 'destructive' });
    }
  };

  // Handle email PO (mock functionality)
  const handleEmailPO = async (poId: string) => {
    const po = purchaseOrders?.find(p => p.id === poId);
    const supplier = suppliers.find(s => s.id === po?.supplier_id);
    
    // Mock email sending
    toast({ 
      title: 'Email Sent', 
      description: `Purchase Order ${po?.po_number} has been emailed to ${supplier?.email}` 
    });
  };

  // Reset form
  const resetForm = () => {
    setFormData({
      supplier_id: '',
      expected_delivery_date: '',
      priority: 'medium',
      delivery_address: '',
      delivery_instructions: '',
      payment_terms: '',
      notes: '',
    });
    setItems([{ product_name: '', description: '', quantity: 1, unit_price: 0, total_price: 0, unit_of_measure: 'units' }]);
  };

  // Get status badge
  const getStatusBadge = (status: string) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-800',
      approved: 'bg-green-100 text-green-800',
      delivered: 'bg-blue-100 text-blue-800',
      cancelled: 'bg-red-100 text-red-800',
    };
    return colors[status as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  // Get priority badge
  const getPriorityBadge = (priority: string) => {
    const colors = {
      high: 'bg-red-100 text-red-800',
      medium: 'bg-yellow-100 text-yellow-800',
      low: 'bg-green-100 text-green-800',
    };
    return colors[priority as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Purchase Orders</h1>
          <p className="text-muted-foreground">
            Create and manage purchase orders for supplies and equipment
          </p>
        </div>
        <Dialog open={createDialog} onOpenChange={setCreateDialog}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              Create PO
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Create Purchase Order</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleCreatePO} className="space-y-6">
              {/* Basic Information */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="supplier_id">Supplier *</Label>
                  <Select value={formData.supplier_id} onValueChange={(value) => setFormData({ ...formData, supplier_id: value })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select supplier" />
                    </SelectTrigger>
                    <SelectContent>
                      {suppliers.map((supplier) => (
                        <SelectItem key={supplier.id} value={supplier.id}>
                          {supplier.name} - {supplier.supplier_type}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="expected_delivery_date">Expected Delivery Date</Label>
                  <Input
                    id="expected_delivery_date"
                    type="date"
                    value={formData.expected_delivery_date}
                    onChange={(e) => setFormData({ ...formData, expected_delivery_date: e.target.value })}
                  />
                </div>
                <div>
                  <Label htmlFor="priority">Priority</Label>
                  <Select value={formData.priority} onValueChange={(value) => setFormData({ ...formData, priority: value })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">Low</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="high">High</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="payment_terms">Payment Terms</Label>
                  <Input
                    id="payment_terms"
                    value={formData.payment_terms}
                    onChange={(e) => setFormData({ ...formData, payment_terms: e.target.value })}
                    placeholder="e.g., Net 30, COD"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="delivery_address">Delivery Address</Label>
                  <Textarea
                    id="delivery_address"
                    value={formData.delivery_address}
                    onChange={(e) => setFormData({ ...formData, delivery_address: e.target.value })}
                    rows={2}
                  />
                </div>
                <div>
                  <Label htmlFor="delivery_instructions">Delivery Instructions</Label>
                  <Textarea
                    id="delivery_instructions"
                    value={formData.delivery_instructions}
                    onChange={(e) => setFormData({ ...formData, delivery_instructions: e.target.value })}
                    rows={2}
                  />
                </div>
              </div>

              {/* Items Section */}
              <div>
                <div className="flex justify-between items-center mb-4">
                  <Label className="text-lg font-semibold">Items</Label>
                  <Button type="button" variant="outline" size="sm" onClick={addItem}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Item
                  </Button>
                </div>
                
                <div className="space-y-3">
                  {items.map((item, index) => (
                    <div key={index} className="grid grid-cols-12 gap-2 p-3 border rounded-lg">
                      <div className="col-span-3">
                        <Input
                          placeholder="Product name *"
                          value={item.product_name}
                          onChange={(e) => updateItem(index, 'product_name', e.target.value)}
                          required
                        />
                      </div>
                      <div className="col-span-3">
                        <Input
                          placeholder="Description"
                          value={item.description}
                          onChange={(e) => updateItem(index, 'description', e.target.value)}
                        />
                      </div>
                      <div className="col-span-1">
                        <Input
                          type="number"
                          placeholder="Qty"
                          min="1"
                          value={item.quantity}
                          onChange={(e) => updateItem(index, 'quantity', parseFloat(e.target.value) || 0)}
                          required
                        />
                      </div>
                      <div className="col-span-2">
                        <Select value={item.unit_of_measure} onValueChange={(value) => updateItem(index, 'unit_of_measure', value)}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="units">Units</SelectItem>
                            <SelectItem value="kg">Kilograms</SelectItem>
                            <SelectItem value="litres">Litres</SelectItem>
                            <SelectItem value="metres">Metres</SelectItem>
                            <SelectItem value="boxes">Boxes</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="col-span-1">
                        <Input
                          type="number"
                          placeholder="Price"
                          min="0"
                          step="0.01"
                          value={item.unit_price}
                          onChange={(e) => updateItem(index, 'unit_price', parseFloat(e.target.value) || 0)}
                          required
                        />
                      </div>
                      <div className="col-span-1">
                        <Input
                          value={`R${item.total_price.toFixed(2)}`}
                          readOnly
                          className="bg-muted"
                        />
                      </div>
                      <div className="col-span-1">
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => removeItem(index)}
                          disabled={items.length === 1}
                          className="text-red-600 hover:text-red-700"
                        >
                          ×
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Totals */}
                <div className="mt-4 p-4 bg-muted rounded-lg">
                  <div className="flex justify-end space-y-2">
                    <div className="w-64 space-y-2">
                      <div className="flex justify-between">
                        <span>Subtotal:</span>
                        <span>R{calculateTotals().subtotal.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>VAT (15%):</span>
                        <span>R{calculateTotals().vatAmount.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between font-semibold text-lg border-t pt-2">
                        <span>Total:</span>
                        <span>R{calculateTotals().total.toFixed(2)}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <Label htmlFor="notes">Notes</Label>
                <Textarea
                  id="notes"
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  rows={3}
                />
              </div>

              <div className="flex gap-2 pt-4">
                <Button type="submit">Create Purchase Order</Button>
                <Button type="button" variant="outline" onClick={() => setCreateDialog(false)}>
                  Cancel
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle>Filters</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                placeholder="Search PO number..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="delivered">Delivered</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>

            <Select value={supplierFilter} onValueChange={setSupplierFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Supplier" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Suppliers</SelectItem>
                {suppliers.map((supplier) => (
                  <SelectItem key={supplier.id} value={supplier.id}>
                    {supplier.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={priorityFilter} onValueChange={setPriorityFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Priority" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Priorities</SelectItem>
                <SelectItem value="high">High</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="low">Low</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Purchase Orders Table */}
      <Card>
        <CardHeader>
          <CardTitle>Purchase Orders ({filteredPOs.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>PO Number</TableHead>
                <TableHead>Supplier</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Priority</TableHead>
                <TableHead>Total Amount</TableHead>
                <TableHead>Expected Delivery</TableHead>
                <TableHead>Created</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredPOs.map((po) => {
                const supplier = suppliers.find(s => s.id === po.supplier_id);
                return (
                  <TableRow key={po.id}>
                    <TableCell className="font-mono">{po.po_number}</TableCell>
                    <TableCell>
                      <div>
                        <div className="font-medium">{supplier?.name || 'Unknown Supplier'}</div>
                        <div className="text-sm text-muted-foreground">{supplier?.supplier_type}</div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge className={getStatusBadge(po.status)}>
                        {po.status.charAt(0).toUpperCase() + po.status.slice(1)}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge className={getPriorityBadge(po.priority)}>
                        {po.priority.charAt(0).toUpperCase() + po.priority.slice(1)}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-medium">R{po.total_amount?.toFixed(2) || '0.00'}</TableCell>
                    <TableCell>
                      {po.expected_delivery_date ? new Date(po.expected_delivery_date).toLocaleDateString() : 'TBD'}
                    </TableCell>
                    <TableCell>{new Date(po.created_at).toLocaleDateString()}</TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => setSelectedPO(po.id)}>
                            <Eye className="h-4 w-4 mr-2" />
                            View Details
                          </DropdownMenuItem>
                          {po.status === 'pending' && (
                            <>
                              <DropdownMenuItem onClick={() => handleApprovePO(po.id)}>
                                <CheckCircle className="h-4 w-4 mr-2" />
                                Approve
                              </DropdownMenuItem>
                              <DropdownMenuItem>
                                <Edit className="h-4 w-4 mr-2" />
                                Edit
                              </DropdownMenuItem>
                            </>
                          )}
                          {(po.status === 'approved' || po.status === 'delivered') && (
                            <DropdownMenuItem onClick={() => handleEmailPO(po.id)}>
                              <Mail className="h-4 w-4 mr-2" />
                              Email PO
                            </DropdownMenuItem>
                          )}
                          {po.status === 'approved' && (
                            <DropdownMenuItem onClick={() => handleMarkDelivered(po.id)}>
                              <Truck className="h-4 w-4 mr-2" />
                              Mark Delivered
                            </DropdownMenuItem>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* PO Detail Dialog */}
      {selectedPO && poDetail && (
        <Dialog open={!!selectedPO} onOpenChange={() => setSelectedPO(null)}>
          <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Purchase Order: {poDetail.po_number}
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-6">
              {/* Header Info */}
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <h3 className="font-semibold mb-3">Purchase Order Information</h3>
                  <div className="space-y-2 text-sm">
                    <div><span className="font-medium">PO Number:</span> {poDetail.po_number}</div>
                    <div><span className="font-medium">Status:</span> 
                      <Badge className={`ml-2 ${getStatusBadge(poDetail.status)}`}>
                        {poDetail.status}
                      </Badge>
                    </div>
                    <div><span className="font-medium">Priority:</span> 
                      <Badge className={`ml-2 ${getPriorityBadge(poDetail.priority)}`}>
                        {poDetail.priority}
                      </Badge>
                    </div>
                    <div><span className="font-medium">Created:</span> {new Date(poDetail.created_at).toLocaleDateString()}</div>
                    {poDetail.expected_delivery_date && (
                      <div><span className="font-medium">Expected Delivery:</span> {new Date(poDetail.expected_delivery_date).toLocaleDateString()}</div>
                    )}
                  </div>
                </div>
                
                <div>
                  <h3 className="font-semibold mb-3">Supplier Information</h3>
                  <div className="space-y-2 text-sm">
                    <div><span className="font-medium">Company:</span> {poDetail.suppliers?.name}</div>
                    <div><span className="font-medium">Email:</span> {poDetail.suppliers?.email}</div>
                    <div><span className="font-medium">Phone:</span> {poDetail.suppliers?.phone || 'N/A'}</div>
                    <div><span className="font-medium">Contact:</span> {poDetail.suppliers?.contact_person || 'N/A'}</div>
                  </div>
                </div>
              </div>

              {/* Financial Summary */}
              <div>
                <h3 className="font-semibold mb-3">Financial Summary</h3>
                <div className="grid grid-cols-3 gap-4">
                  <div className="text-center p-3 bg-muted rounded-lg">
                    <div className="text-2xl font-bold">R{poDetail.subtotal?.toFixed(2) || '0.00'}</div>
                    <div className="text-sm text-muted-foreground">Subtotal</div>
                  </div>
                  <div className="text-center p-3 bg-muted rounded-lg">
                    <div className="text-2xl font-bold">R{poDetail.vat_amount?.toFixed(2) || '0.00'}</div>
                    <div className="text-sm text-muted-foreground">VAT ({poDetail.vat_percentage}%)</div>
                  </div>
                  <div className="text-center p-3 bg-primary/10 rounded-lg">
                    <div className="text-2xl font-bold text-primary">R{poDetail.total_amount?.toFixed(2) || '0.00'}</div>
                    <div className="text-sm text-muted-foreground">Total Amount</div>
                  </div>
                </div>
              </div>

              {/* Delivery Information */}
              {(poDetail.delivery_address || poDetail.delivery_instructions) && (
                <div className="grid grid-cols-2 gap-6">
                  {poDetail.delivery_address && (
                    <div>
                      <h3 className="font-semibold mb-2">Delivery Address</h3>
                      <p className="text-sm text-muted-foreground">{poDetail.delivery_address}</p>
                    </div>
                  )}
                  
                  {poDetail.delivery_instructions && (
                    <div>
                      <h3 className="font-semibold mb-2">Delivery Instructions</h3>
                      <p className="text-sm text-muted-foreground">{poDetail.delivery_instructions}</p>
                    </div>
                  )}
                </div>
              )}

              {/* Payment Terms & Notes */}
              <div className="grid grid-cols-2 gap-6">
                {poDetail.payment_terms && (
                  <div>
                    <h3 className="font-semibold mb-2">Payment Terms</h3>
                    <p className="text-sm text-muted-foreground">{poDetail.payment_terms}</p>
                  </div>
                )}
                
                {poDetail.notes && (
                  <div>
                    <h3 className="font-semibold mb-2">Notes</h3>
                    <p className="text-sm text-muted-foreground">{poDetail.notes}</p>
                  </div>
                )}
              </div>

              {/* Status Timeline */}
              <div>
                <h3 className="font-semibold mb-3 flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  Status Timeline
                </h3>
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                    <div className="text-sm">
                      <span className="font-medium">Created</span>
                      <div className="text-muted-foreground">
                        {new Date(poDetail.created_at).toLocaleString()}
                      </div>
                    </div>
                  </div>
                  
                  {poDetail.approval_date && (
                    <div className="flex items-center gap-3">
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      <div className="text-sm">
                        <span className="font-medium">Approved</span>
                        <div className="text-muted-foreground">
                          {new Date(poDetail.approval_date).toLocaleString()}
                        </div>
                      </div>
                    </div>
                  )}
                  
                  {poDetail.fulfilled_at && (
                    <div className="flex items-center gap-3">
                      <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                      <div className="text-sm">
                        <span className="font-medium">Delivered</span>
                        <div className="text-muted-foreground">
                          {new Date(poDetail.fulfilled_at).toLocaleString()}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
};

export default PurchaseOrders;
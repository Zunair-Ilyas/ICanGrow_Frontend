import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { SuppliersService, Supplier } from '@/services';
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
import { Plus, Search, MoreHorizontal, Building, Star, Calendar, CheckCircle, XCircle, Archive, Edit, Eye } from 'lucide-react';
import { toast } from '@/hooks/use-toast';


const Suppliers = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [approvalFilter, setApprovalFilter] = useState('all');
  const [selectedSupplier, setSelectedSupplier] = useState<string | null>(null);
  const [createDialog, setCreateDialog] = useState(false);
  const [editDialog, setEditDialog] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    contact_person: '',
    license_number: '',
    supplier_type: 'equipment',
    payment_terms: '',
    notes: '',
  });

  // Fetch suppliers
  const suppliersService = new SuppliersService();
  const { data: suppliers = [], isLoading, refetch } = useQuery({
    queryKey: ['suppliers'],
    queryFn: async () => {
      try {
        const response = await suppliersService.getSuppliers({
          searchTerm: searchTerm || undefined,
          status: statusFilter !== 'all' ? statusFilter as 'active' | 'inactive' : undefined,
          supplier_type: typeFilter !== 'all' ? typeFilter : undefined,
          approval_status: approvalFilter !== 'all' ? approvalFilter as 'pending' | 'approved' | 'rejected' | 'archived' : undefined,
          limit: 100
        });
        return response.data;
      } catch (error) {
        console.error('Error fetching suppliers:', error);
        return [];
      }
    },
  });

  // Fetch supplier details for selected supplier
  const { data: supplierDetail } = useQuery({
    queryKey: ['supplier-detail', selectedSupplier],
    queryFn: async () => {
      if (!selectedSupplier) return null;
      
      try {
        return await suppliersService.getSupplierById(selectedSupplier);
      } catch (error) {
        console.error('Error fetching supplier detail:', error);
        throw error;
      }
    },
    enabled: !!selectedSupplier,
  });

  // Filter suppliers
  const filteredSuppliers = suppliers.filter((supplier) => {
    const matchesSearch = 
      supplier.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      supplier.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (supplier.contact_person?.toLowerCase().includes(searchTerm.toLowerCase()) || false);
    
    const matchesStatus = statusFilter === 'all' || supplier.status === statusFilter;
    const matchesType = typeFilter === 'all' || supplier.supplier_type === typeFilter;
    const matchesApproval = approvalFilter === 'all' || supplier.approval_status === approvalFilter;

    return matchesSearch && matchesStatus && matchesType && matchesApproval;
  });

  // Handle create supplier
  const handleCreateSupplier = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      await suppliersService.createSupplier({
        ...formData,
        status: 'active',
        approval_status: 'pending',
        tax_id: '', // Add default value if not in form
      });

      toast({ title: 'Success', description: 'Supplier created successfully' });
      setCreateDialog(false);
      setFormData({
        name: '',
        email: '',
        phone: '',
        address: '',
        contact_person: '',
        license_number: '',
        supplier_type: 'equipment',
        payment_terms: '',
        notes: '',
      });
      refetch();
    } catch (error) {
      console.error('Error creating supplier:', error);
      toast({ title: 'Error', description: 'Failed to create supplier', variant: 'destructive' });
    }
  };

  // Handle edit supplier
  const handleEditSupplier = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      await suppliersService.updateSupplier(selectedSupplier!, formData);

      toast({ title: 'Success', description: 'Supplier updated successfully' });
      setEditDialog(false);
      refetch();
    } catch (error) {
      console.error('Error updating supplier:', error);
      toast({ title: 'Error', description: 'Failed to update supplier', variant: 'destructive' });
    }
  };

  // Handle supplier approval
  const handleSupplierApproval = async (supplierId: string, status: 'approved' | 'rejected') => {
    try {
      await suppliersService.approveSupplier(supplierId, { status });

      toast({ 
        title: 'Success', 
        description: `Supplier ${status === 'approved' ? 'approved' : 'rejected'} successfully` 
      });
      refetch();
    } catch (error) {
      console.error('Error updating supplier approval:', error);
      toast({ title: 'Error', description: 'Failed to update supplier status', variant: 'destructive' });
    }
  };

  // Handle archive supplier
  const handleArchiveSupplier = async (supplierId: string) => {
    try {
      await suppliersService.archiveSupplier(supplierId);

      toast({ title: 'Success', description: 'Supplier archived successfully' });
      refetch();
    } catch (error) {
      console.error('Error archiving supplier:', error);
      toast({ title: 'Error', description: 'Failed to archive supplier', variant: 'destructive' });
    }
  };

  // Get approval status badge
  const getApprovalBadge = (status: string) => {
    const colors = {
      approved: 'bg-green-100 text-green-800',
      pending: 'bg-yellow-100 text-yellow-800',
      rejected: 'bg-red-100 text-red-800',
    };
    return colors[status as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  // Get status badge
  const getStatusBadge = (status: string) => {
    const colors = {
      active: 'bg-blue-100 text-blue-800',
      inactive: 'bg-gray-100 text-gray-800',
      archived: 'bg-red-100 text-red-800',
    };
    return colors[status as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  // Render star rating
  const renderStarRating = (rating: number) => {
    return (
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`h-4 w-4 ${
              star <= rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'
            }`}
          />
        ))}
        <span className="text-sm text-muted-foreground ml-1">({rating}/5)</span>
      </div>
    );
  };

  // Open edit dialog with supplier data
  const openEditDialog = (supplier: Supplier) => {
    setFormData({
      name: supplier.name,
      email: supplier.email,
      phone: supplier.phone || '',
      address: supplier.address || '',
      contact_person: supplier.contact_person || '',
      license_number: supplier.license_number || '',
      supplier_type: supplier.supplier_type,
      payment_terms: supplier.payment_terms || '',
      notes: supplier.notes || '',
    });
    setSelectedSupplier(supplier.id);
    setEditDialog(true);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Suppliers</h1>
          <p className="text-muted-foreground">
            Manage supplier relationships and vendor information
          </p>
        </div>
        <Dialog open={createDialog} onOpenChange={setCreateDialog}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              Add Supplier
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Add New Supplier</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleCreateSupplier} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="name">Company Name *</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="email">Email *</Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="phone">Phone</Label>
                  <Input
                    id="phone"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  />
                </div>
                <div>
                  <Label htmlFor="contact_person">Contact Person</Label>
                  <Input
                    id="contact_person"
                    value={formData.contact_person}
                    onChange={(e) => setFormData({ ...formData, contact_person: e.target.value })}
                  />
                </div>
                <div>
                  <Label htmlFor="license_number">License Number</Label>
                  <Input
                    id="license_number"
                    value={formData.license_number}
                    onChange={(e) => setFormData({ ...formData, license_number: e.target.value })}
                  />
                </div>
                <div>
                  <Label htmlFor="supplier_type">Supplier Type</Label>
                  <Select value={formData.supplier_type} onValueChange={(value) => setFormData({ ...formData, supplier_type: value })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="equipment">Equipment</SelectItem>
                      <SelectItem value="materials">Materials</SelectItem>
                      <SelectItem value="packaging">Packaging</SelectItem>
                      <SelectItem value="services">Services</SelectItem>
                      <SelectItem value="nutrients">Nutrients</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div>
                <Label htmlFor="address">Address</Label>
                <Textarea
                  id="address"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  rows={2}
                />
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
                <Button type="submit">Create Supplier</Button>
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
                placeholder="Search suppliers..."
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
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="inactive">Inactive</SelectItem>
                <SelectItem value="archived">Archived</SelectItem>
              </SelectContent>
            </Select>

            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="equipment">Equipment</SelectItem>
                <SelectItem value="materials">Materials</SelectItem>
                <SelectItem value="packaging">Packaging</SelectItem>
                <SelectItem value="services">Services</SelectItem>
                <SelectItem value="nutrients">Nutrients</SelectItem>
              </SelectContent>
            </Select>

            <Select value={approvalFilter} onValueChange={setApprovalFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Approval Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Approval Status</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Suppliers Table */}
      <Card>
        <CardHeader>
          <CardTitle>Suppliers ({filteredSuppliers.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Company</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Contact</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Approval</TableHead>
                <TableHead>Quality Rating</TableHead>
                <TableHead>Last Audit</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredSuppliers.map((supplier) => (
                <TableRow key={supplier.id}>
                  <TableCell>
                    <div>
                      <div className="font-medium">{supplier.name}</div>
                      <div className="text-sm text-muted-foreground">{supplier.email}</div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">
                      {supplier.supplier_type.charAt(0).toUpperCase() + supplier.supplier_type.slice(1)}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm">
                      <div>{supplier.contact_person || 'N/A'}</div>
                      <div className="text-muted-foreground">{supplier.phone || 'No phone'}</div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge className={getStatusBadge(supplier.status)}>
                      {supplier.status.charAt(0).toUpperCase() + supplier.status.slice(1)}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge className={getApprovalBadge(supplier.approval_status)}>
                      {supplier.approval_status.charAt(0).toUpperCase() + supplier.approval_status.slice(1)}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {renderStarRating(supplier.quality_rating)}
                  </TableCell>
                  <TableCell>
                    <div className="text-sm">
                      {supplier.last_audit_date ? (
                        <>
                          <div>{new Date(supplier.last_audit_date).toLocaleDateString()}</div>
                          <div className="text-muted-foreground">
                            Next: {supplier.next_audit_date ? new Date(supplier.next_audit_date).toLocaleDateString() : 'TBD'}
                          </div>
                        </>
                      ) : (
                        'No audit'
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => setSelectedSupplier(supplier.id)}>
                          <Eye className="h-4 w-4 mr-2" />
                          View Details
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => openEditDialog(supplier)}>
                          <Edit className="h-4 w-4 mr-2" />
                          Edit
                        </DropdownMenuItem>
                        {supplier.approval_status === 'pending' && (
                          <>
                            <DropdownMenuItem onClick={() => handleSupplierApproval(supplier.id, 'approved')}>
                              <CheckCircle className="h-4 w-4 mr-2" />
                              Approve
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleSupplierApproval(supplier.id, 'rejected')}>
                              <XCircle className="h-4 w-4 mr-2" />
                              Reject
                            </DropdownMenuItem>
                          </>
                        )}
                        {supplier.status !== 'archived' && (
                          <DropdownMenuItem onClick={() => handleArchiveSupplier(supplier.id)}>
                            <Archive className="h-4 w-4 mr-2" />
                            Archive
                          </DropdownMenuItem>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Edit Supplier Dialog */}
      <Dialog open={editDialog} onOpenChange={setEditDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit Supplier</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleEditSupplier} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="edit-name">Company Name *</Label>
                <Input
                  id="edit-name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label htmlFor="edit-email">Email *</Label>
                <Input
                  id="edit-email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label htmlFor="edit-phone">Phone</Label>
                <Input
                  id="edit-phone"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="edit-contact_person">Contact Person</Label>
                <Input
                  id="edit-contact_person"
                  value={formData.contact_person}
                  onChange={(e) => setFormData({ ...formData, contact_person: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="edit-license_number">License Number</Label>
                <Input
                  id="edit-license_number"
                  value={formData.license_number}
                  onChange={(e) => setFormData({ ...formData, license_number: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="edit-supplier_type">Supplier Type</Label>
                <Select value={formData.supplier_type} onValueChange={(value) => setFormData({ ...formData, supplier_type: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="equipment">Equipment</SelectItem>
                    <SelectItem value="materials">Materials</SelectItem>
                    <SelectItem value="packaging">Packaging</SelectItem>
                    <SelectItem value="services">Services</SelectItem>
                    <SelectItem value="nutrients">Nutrients</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div>
              <Label htmlFor="edit-address">Address</Label>
              <Textarea
                id="edit-address"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                rows={2}
              />
            </div>
            <div>
              <Label htmlFor="edit-payment_terms">Payment Terms</Label>
              <Input
                id="edit-payment_terms"
                value={formData.payment_terms}
                onChange={(e) => setFormData({ ...formData, payment_terms: e.target.value })}
                placeholder="e.g., Net 30, COD"
              />
            </div>
            <div>
              <Label htmlFor="edit-notes">Notes</Label>
              <Textarea
                id="edit-notes"
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                rows={3}
              />
            </div>
            <div className="flex gap-2 pt-4">
              <Button type="submit">Update Supplier</Button>
              <Button type="button" variant="outline" onClick={() => setEditDialog(false)}>
                Cancel
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Supplier Detail Dialog */}
      {selectedSupplier && supplierDetail && (
        <Dialog open={!!selectedSupplier} onOpenChange={() => setSelectedSupplier(null)}>
          <DialogContent className="max-w-4xl">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Building className="h-5 w-5" />
                {supplierDetail.name}
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-6">
              {/* Basic Info */}
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <h3 className="font-semibold mb-3">Contact Information</h3>
                  <div className="space-y-2 text-sm">
                    <div><span className="font-medium">Email:</span> {supplierDetail.email}</div>
                    <div><span className="font-medium">Phone:</span> {supplierDetail.phone || 'N/A'}</div>
                    <div><span className="font-medium">Contact:</span> {supplierDetail.contact_person || 'N/A'}</div>
                    <div><span className="font-medium">License:</span> {supplierDetail.license_number || 'N/A'}</div>
                  </div>
                </div>
                
                <div>
                  <h3 className="font-semibold mb-3">Status & Performance</h3>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium">Status:</span>
                      <Badge className={getStatusBadge(supplierDetail.status)}>
                        {supplierDetail.status}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium">Approval:</span>
                      <Badge className={getApprovalBadge(supplierDetail.approval_status)}>
                        {supplierDetail.approval_status}
                      </Badge>
                    </div>
                    <div>
                      <span className="text-sm font-medium">Quality Rating:</span>
                      <div className="mt-1">{renderStarRating(supplierDetail.quality_rating)}</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Performance Metrics */}
              <div>
                <h3 className="font-semibold mb-3">Performance Metrics</h3>
                <div className="grid grid-cols-3 gap-4">
                  <div className="text-center p-3 bg-muted rounded-lg">
                    <div className="text-2xl font-bold">{supplierDetail.performance_score}/100</div>
                    <div className="text-sm text-muted-foreground">Overall Score</div>
                  </div>
                  <div className="text-center p-3 bg-muted rounded-lg">
                    <div className="text-2xl font-bold">{supplierDetail.delivery_rating}/5</div>
                    <div className="text-sm text-muted-foreground">Delivery Rating</div>
                  </div>
                  <div className="text-center p-3 bg-muted rounded-lg">
                    <div className="text-2xl font-bold">{supplierDetail.compliance_rating}/5</div>
                    <div className="text-sm text-muted-foreground">Compliance Rating</div>
                  </div>
                </div>
              </div>

              {/* Additional Info */}
              <div className="grid grid-cols-2 gap-6">
                {supplierDetail.address && (
                  <div>
                    <h3 className="font-semibold mb-2">Address</h3>
                    <p className="text-sm text-muted-foreground">{supplierDetail.address}</p>
                  </div>
                )}
                
                {supplierDetail.payment_terms && (
                  <div>
                    <h3 className="font-semibold mb-2">Payment Terms</h3>
                    <p className="text-sm text-muted-foreground">{supplierDetail.payment_terms}</p>
                  </div>
                )}
              </div>

              {supplierDetail.notes && (
                <div>
                  <h3 className="font-semibold mb-2">Notes</h3>
                  <p className="text-sm text-muted-foreground">{supplierDetail.notes}</p>
                </div>
              )}

              {/* Audit History */}
              <div>
                <h3 className="font-semibold mb-3 flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  Audit History
                </h3>
                <div className="space-y-2">
                  {supplierDetail.last_audit_date ? (
                    <>
                      <div className="flex justify-between text-sm">
                        <span>Last Audit:</span>
                        <span>{new Date(supplierDetail.last_audit_date).toLocaleDateString()}</span>
                      </div>
                      {supplierDetail.next_audit_date && (
                        <div className="flex justify-between text-sm">
                          <span>Next Audit:</span>
                          <span>{new Date(supplierDetail.next_audit_date).toLocaleDateString()}</span>
                        </div>
                      )}
                    </>
                  ) : (
                    <p className="text-sm text-muted-foreground">No audit history available</p>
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

export default Suppliers;
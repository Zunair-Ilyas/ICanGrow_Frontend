import { useState } from 'react';
import { ClientsList } from '@/components/clients/ClientsList';
import { ClientStats } from '@/components/clients/ClientStats';
import { CreateClientDialog } from '@/components/clients/CreateClientDialog';
import { ErrorBoundary } from '@/components/clients/ErrorBoundary';
import { Client } from '@/services';

const Clients = () => {
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [editingClient, setEditingClient] = useState<Client | null>(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const handleCreateClient = () => {
    setEditingClient(null);
    setShowCreateDialog(true);
  };

  const handleEditClient = (client: Client) => {
    setEditingClient(client);
    setShowCreateDialog(true);
  };

  const handleDialogSuccess = () => {
    setRefreshTrigger(prev => prev + 1);
  };

  const handleDialogClose = () => {
    setShowCreateDialog(false);
    setEditingClient(null);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Clients</h1>
        <p className="text-muted-foreground">
          Manage customer relationships and client information
        </p>
      </div>

      <ErrorBoundary>
        {/* Client Statistics */}
        <ClientStats />
      </ErrorBoundary>

      <ErrorBoundary>
        {/* Clients List */}
        <ClientsList 
          onCreateClient={handleCreateClient}
          onEditClient={handleEditClient}
          refreshTrigger={refreshTrigger}
        />
      </ErrorBoundary>

      {/* Create/Edit Client Dialog */}
      <CreateClientDialog
        isOpen={showCreateDialog}
        onClose={handleDialogClose}
        onSuccess={handleDialogSuccess}
        editingClient={editingClient}
      />
    </div>
  );
};

export default Clients;
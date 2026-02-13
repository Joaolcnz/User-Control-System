import { useState, useEffect, useCallback } from "react";
import { Plus, Users, RefreshCw, AlertCircle } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { getUsers, createUser, updateUser, deleteUser, type User } from "@/services/api";
import UserCard from "@/components/UserCard";
import UserFormModal from "@/components/UserFormModal";
import DeleteConfirmModal from "@/components/DeleteConfirmModal";
import { toast } from "sonner";
import { ModeToggle } from "@/components/ModeToggle";

const Index = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [deletingUser, setDeletingUser] = useState<User | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getUsers();
      setUsers(data);
    } catch (err) {
      setError("Não foi possível carregar os usuários. Verifique se a API está rodando.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleCreate = () => {
    setEditingUser(null);
    setFormOpen(true);
  };

  const handleEdit = (user: User) => {
    setEditingUser(user);
    setFormOpen(true);
  };

  const handleDeleteClick = (user: User) => {
    setDeletingUser(user);
    setDeleteOpen(true);
  };

  const handleFormSubmit = async (data: { nome: string; email: string; senha: string }) => {
    setSubmitting(true);
    try {
      if (editingUser) {
        await updateUser(editingUser.id, {
          nome: data.nome,
          email: data.email,
          senha: data.senha,
        });
        toast.success("Usuário atualizado com sucesso");
      } else {
        await createUser(data);
        toast.success("Usuário criado com sucesso");
      }
      setFormOpen(false);
      fetchUsers();
    } catch {
      toast.error("Erro ao salvar usuário");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deletingUser) return;
    setSubmitting(true);
    try {
      await deleteUser(deletingUser.id);
      toast.success("Usuário removido com sucesso");
      setDeleteOpen(false);
      setDeletingUser(null);
      fetchUsers();
    } catch {
      toast.error("Erro ao remover usuário");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background transition-colors duration-300">
      <div className="mx-auto max-w-2xl px-5 py-16">
        {/* Header */}
        <div className="mb-10 flex items-end justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-foreground">
              Usuários
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Gerencie os usuários do sistema
            </p>
          </div>
          <div className="flex items-center gap-3">
            <ModeToggle />
            <button
              onClick={handleCreate}
              className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground transition-all hover:opacity-90 active:scale-[0.98]"
            >
              <Plus className="h-4 w-4" />
              Novo usuário
            </button>
          </div>
        </div>

        {/* Content */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-24 text-muted-foreground">
            <RefreshCw className="h-5 w-5 animate-spin mb-3" />
            <p className="text-sm">Carregando usuários...</p>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center py-24 text-muted-foreground">
            <AlertCircle className="h-6 w-6 mb-3" />
            <p className="text-sm text-center max-w-xs">{error}</p>
            <button
              onClick={fetchUsers}
              className="mt-4 text-sm font-medium text-primary hover:underline"
            >
              Tentar novamente
            </button>
          </div>
        ) : users.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-muted-foreground">
            <Users className="h-8 w-8 mb-3 opacity-40" />
            <p className="text-sm">Nenhum usuário cadastrado</p>
            <button
              onClick={handleCreate}
              className="mt-3 text-sm font-medium text-primary hover:underline"
            >
              Criar primeiro usuário
            </button>
          </div>
        ) : (
          <motion.div layout className="grid gap-3">
            <AnimatePresence mode="popLayout">
              {users.map((user) => (
                <UserCard
                  key={user.id}
                  user={user}
                  onEdit={handleEdit}
                  onDelete={handleDeleteClick}
                />
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </div>

      {/* Modals */}
      <UserFormModal
        open={formOpen}
        user={editingUser}
        loading={submitting}
        onClose={() => setFormOpen(false)}
        onSubmit={handleFormSubmit}
      />
      <DeleteConfirmModal
        open={deleteOpen}
        user={deletingUser}
        loading={submitting}
        onClose={() => {
          setDeleteOpen(false);
          setDeletingUser(null);
        }}
        onConfirm={handleDeleteConfirm}
      />
    </div>
  );
};

export default Index;

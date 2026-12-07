"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Users, Shield, ShieldCheck, Edit } from "lucide-react";
import { Admin } from "@/lib/types";
import { getAdmin, getToken } from "@/lib/auth";
import axios from "axios";
import { toast } from "sonner";
import PasswordUpdateForm from "@/components/PasswordUpdateForm";

export default function ProfilePage() {
  const [admin, setAdmin] = useState<Admin | null>(null);
  const [storedAdmin, setStoredAdmin] = useState<{ id?: string } | null>(null);
  const [showUpdateForm, setShowUpdateForm] = useState(false);

  const apiUrl = process.env.NEXT_PUBLIC_API;

  // Lecture safe du localStorage côté client
  useEffect(() => {
    setStoredAdmin(getAdmin());
  }, []);

  const fetchAdmin = async () => {
    if (!storedAdmin?.id) return;
    try {
      const response = await axios.get(`${apiUrl}/admins/${storedAdmin.id}`, {
        headers: { Authorization: `Bearer ${getToken()}` },
      });
      setAdmin(response.data.data);
    } catch (error) {
      toast.error("Erreur lors du chargement de l'administrateur");
    }
  };

  useEffect(() => {
    if (storedAdmin) fetchAdmin();
  }, [storedAdmin]);

  const handlePasswordUpdate = async (currentPassword: string, newPassword: string) => {
    if (!admin) return;
    try {
      await axios.patch(`${apiUrl}/admins/${admin.id}`, { password: newPassword }, {
        headers: { Authorization: `Bearer ${getToken()}` },
      });
      setShowUpdateForm(false);
    } catch (error: any) {
      throw new Error(error?.response?.data?.message || "Erreur lors de la mise à jour du mot de passe");
    }
  };

  const getRoleBadge = (role: string) => {
    switch (role) {
      case 'super_admin':
        return (
          <Badge className="bg-[#940806] hover:bg-[#940806]/90 text-white">
            <ShieldCheck className="w-3 h-3 mr-1" />
            Super Admin
          </Badge>
        );
      case 'admin':
        return (
          <Badge className="bg-[#343b52] hover:bg-[#343b52]/90 text-white">
            <Shield className="w-3 h-3 mr-1" />
            Admin
          </Badge>
        );
      default:
        return (
          <Badge variant="secondary">
            <Users className="w-3 h-3 mr-1" />
            Utilisateur
          </Badge>
        );
    }
  };

  return (
      <div className="space-y-6">
        <div className="admin-page-heading">
          <div>
            <h1>Mon profil</h1>
            <p className="text-gray-600 mt-1">
              Consultez votre compte et modifiez votre mot de passe.
            </p>
          </div>
        </div>

        {showUpdateForm && (
          <PasswordUpdateForm
            onSubmit={({ currentPassword, newPassword }) => handlePasswordUpdate(currentPassword, newPassword)}
          />
        )}

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {admin && (
            <Card key={admin.id} className="admin-card">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div>
                      <CardTitle className="text-lg font-semibold text-gray-900">{admin.name}</CardTitle>
                      <p className="text-sm text-gray-600">{admin.email}</p>
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <button
                      type="button" aria-label="Modifier le mot de passe"
                      onClick={() => setShowUpdateForm(true)}
                      className="p-2 text-gray-400 hover:text-[#343b52] hover:bg-gray-100 rounded-lg transition-colors"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-500">Rôle :</span>
                    {getRoleBadge(admin.role)}
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-500">Statut :</span>
                    <Badge variant="outline" className="text-green-600 border-green-200">Actif</Badge>
                  </div>
                  <div className="pt-2 border-t border-gray-100">
                    <p className="text-xs text-gray-500">
                      Créé le {new Date(admin.created_at).toLocaleDateString('fr-FR')}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
  );
}

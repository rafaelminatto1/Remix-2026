"use server";

import { api } from "../../services/api";

/**
 * Server Action para salvar transação (criar ou atualizar)
 * Compatível com React 19 useActionState
 */
export async function saveTransactionAction(_prevState: any, formData: FormData) {
  const data = {
    description: formData.get("description") as string,
    amount: parseFloat(formData.get("amount") as string),
    type: formData.get("type") as "income" | "expense",
    category: formData.get("category") as string,
    date: formData.get("date") as string,
    status: formData.get("status") as "paid" | "pending",
    clinicId: formData.get("clinicId") as string,
  };

  const id = formData.get("id") as string;

  try {
    if (id) {
      await api.financial.update(id, data);
    } else {
      await api.financial.create(data.clinicId, data);
    }
    return { success: true, message: "Transação salva com sucesso!" };
  } catch (_error) {
    return { success: false, message: "Erro ao salvar transação." };
  }
}

/**
 * Server Action para deletar transação
 */
export async function deleteTransactionAction(id: string) {
  try {
    await api.financial.delete(id);
    return { success: true };
  } catch (_error) {
    return { success: false };
  }
}

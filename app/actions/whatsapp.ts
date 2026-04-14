'use server';

import { revalidatePath } from 'next/cache';

/**
 * Envia um lembrete de agendamento via WhatsApp usando a API Oficial do WhatsApp Business.
 * 
 * @param appointmentId O ID do agendamento
 * @returns Objeto com status de sucesso e mensagem
 */
export async function sendAppointmentReminder(appointmentId: string): Promise<{ success: boolean; message: string }> {
  try {
    await new Promise((resolve) => setTimeout(resolve, 300));

    const appointmentData = {
      id: appointmentId,
      patientName: 'Ana Silva',
      patientPhone: '5511999991234',
      physioName: 'Dr. Pedro',
      startTime: '14:00',
    };

    const message = `Olá ${appointmentData.patientName}, sua sessão é amanhã às ${appointmentData.startTime} com ${appointmentData.physioName}. Responda SIM para confirmar.`;

    // Simulação da chamada para a API Oficial do WhatsApp Business
    console.log(`[WhatsApp API Oficial] Enviando lembrete para ${appointmentData.patientPhone}: ${message}`);

    revalidatePath('/agenda');
    revalidatePath('/'); 

    return { 
      success: true, 
      message: 'Lembrete de WhatsApp enviado com sucesso!' 
    };

  } catch (error) {
    console.error('Erro ao enviar lembrete:', error);
    return { 
      success: false, 
      message: error instanceof Error ? error.message : 'Erro desconhecido ao processar o envio.' 
    };
  }
}

/**
 * Envia uma mensagem de reativação para pacientes inativos.
 */
export async function sendReactivationMessage(patientId: string): Promise<{ success: boolean; message: string }> {
  try {
    await new Promise((resolve) => setTimeout(resolve, 300));
    const patientPhone = '5511999991234';
    const message = `Olá! Faz um tempo que não nos vemos. Como você está se sentindo? Temos novos horários disponíveis para avaliação, gostaria de agendar?`;
    
    console.log(`[WhatsApp API Oficial] Enviando reativação para ${patientPhone}: ${message}`);
    return { success: true, message: 'Mensagem de reativação enviada com sucesso!' };
  } catch (error) {
    return { success: false, message: 'Erro ao enviar mensagem de reativação.' };
  }
}

/**
 * Envia conteúdo específico baseado na patologia do paciente.
 */
export async function sendPathologyContent(patientId: string, pathology: string): Promise<{ success: boolean; message: string }> {
  try {
    await new Promise((resolve) => setTimeout(resolve, 300));
    const patientPhone = '5511999991234';
    
    let contentLink = 'https://fisioflow.com/blog/dicas-gerais';
    if (pathology.toLowerCase().includes('lombalgia')) {
      contentLink = 'https://fisioflow.com/blog/exercicios-lombalgia';
    } else if (pathology.toLowerCase().includes('hérnia')) {
      contentLink = 'https://fisioflow.com/blog/cuidados-hernia-disco';
    }

    const message = `Olá! Preparamos um conteúdo especial sobre ${pathology} que pode te ajudar no seu tratamento: ${contentLink}`;
    
    console.log(`[WhatsApp API Oficial] Enviando conteúdo de ${pathology} para ${patientPhone}: ${message}`);
    return { success: true, message: 'Conteúdo enviado com sucesso!' };
  } catch (error) {
    return { success: false, message: 'Erro ao enviar conteúdo.' };
  }
}

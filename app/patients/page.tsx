
'use client';

import React from 'react';
import PatientsList from '../../components/PatientsList';
import { useRouter } from '../../hooks/useRouter';

interface PatientsPageProps {
    onViewPatient?: (id: string) => void;
    onNewPatient?: () => void;
    initialStatus?: 'all' | 'active' | 'inactive';
    lastUpdate?: number;
}

export default function PatientsPage({ onViewPatient, onNewPatient, initialStatus, lastUpdate }: PatientsPageProps) {
  const router = useRouter();

  const handleViewPatient = (id: string) => {
    if (onViewPatient) {
      onViewPatient(id);
    } else {
      router.push(`/patients/${id}`);
    }
  };

  return (
    <div className="space-y-6">
      <PatientsList 
        onViewPatient={handleViewPatient} 
        onNewPatient={onNewPatient}
        initialStatus={initialStatus}
        lastUpdate={lastUpdate}
      />
    </div>
  );
}

export function validateCsvFile(file: File | null): string | null {
  return file && file.name.toLowerCase().endsWith(".csv") ? null : "Selecciona un archivo CSV valido.";
}

export function validatePredictionForm(customerId: string, modelKey: string, cutoffDate: string): string | null {
  if (!customerId || !modelKey || !cutoffDate) return "Completa todos los campos.";
  const date = new Date(cutoffDate);
  if (Number.isNaN(date.getTime()) || date.getTime() > Date.now()) return "Selecciona una fecha de corte valida que no este en el futuro.";
  return null;
}

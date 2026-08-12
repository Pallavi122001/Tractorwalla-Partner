
//Format date & time with month name: "4 Aug 2026, 2:00 PM"
export const formatFullDateTime = (dateInput?: string | Date | number | null): string => {
  if (!dateInput) return '';

  try {
    const date = new Date(dateInput);
    if (isNaN(date.getTime())) return typeof dateInput === 'string' ? dateInput : '';

    const dateStr = date.toLocaleDateString('en-US', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });

    const timeStr = date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });

    return `${dateStr}, ${timeStr}`;
  } catch {
    return typeof dateInput === 'string' ? dateInput : '';
  }
};

//"4 Aug 2026, 2:00 PM" format
export const formatDateTime = (dateInput?: string | Date | number | null): string => {
  return formatFullDateTime(dateInput);
};

//Format date only: "4 Aug 2026"
export const formatDate = (dateInput?: string | Date | number | null): string => {
  if (!dateInput) return '';

  try {
    const date = new Date(dateInput);
    if (isNaN(date.getTime())) return typeof dateInput === 'string' ? dateInput : '';

    return date.toLocaleDateString('en-US', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return typeof dateInput === 'string' ? dateInput : '';
  }
};

//Format time only: "2:00 PM"
export const formatTime = (dateInput?: string | Date | number | null): string => {
  if (!dateInput) return '';

  try {
    const date = new Date(dateInput);
    if (isNaN(date.getTime())) return typeof dateInput === 'string' ? dateInput : '';

    return date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  } catch {
    return typeof dateInput === 'string' ? dateInput : '';
  }
};

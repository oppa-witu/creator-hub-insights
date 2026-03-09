export function downloadTemplate(filename: string, headers: string[], exampleRow?: (string | number)[]) {
  const rows: (string | number)[][] = [headers];
  if (exampleRow) {
    rows.push(exampleRow);
  }
  
  const csvContent = rows.map((row) =>
    row.map((cell) => {
      const str = String(cell);
      return str.includes(",") || str.includes('"') ? `"${str.replace(/"/g, '""')}"` : str;
    }).join(",")
  ).join("\n");

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${filename}-template.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

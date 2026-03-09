import { useState, useRef } from "react";
import { downloadTemplate } from "@/lib/downloadTemplate";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Upload, FileSpreadsheet, AlertCircle, CheckCircle2 } from "lucide-react";
import { parseCSV } from "@/lib/parseCSV";
import { toast } from "sonner";

interface CSVImportDialogProps {
  title: string;
  expectedHeaders: string[];
  exampleRow?: (string | number)[];
  templateName?: string;
  onImport: (rows: string[][]) => { success: number; errors: string[] };
  children?: React.ReactNode;
}

export function CSVImportDialog({ title, expectedHeaders, exampleRow, templateName = "template", onImport, children }: CSVImportDialogProps) {
  const [open, setOpen] = useState(false);
  const [preview, setPreview] = useState<string[][] | null>(null);
  const [fileName, setFileName] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      const rows = parseCSV(text);
      setPreview(rows);
    };
    reader.readAsText(file);
  };

  const handleImport = () => {
    if (!preview || preview.length < 2) {
      toast.error("CSV must have a header row and at least one data row");
      return;
    }

    const result = onImport(preview);
    if (result.success > 0) {
      toast.success(`Successfully imported ${result.success} record(s)`);
    }
    if (result.errors.length > 0) {
      result.errors.slice(0, 3).forEach((err) => toast.error(err));
    }

    setOpen(false);
    setPreview(null);
    setFileName("");
  };

  const reset = () => {
    setPreview(null);
    setFileName("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  return (
    <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (!o) reset(); }}>
      <DialogTrigger asChild>
        {children || (
          <Button variant="outline" size="sm">
            <Upload className="h-4 w-4 mr-2" />
            Import CSV
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription className="space-y-2">
            <p>Upload a CSV file with the following columns: {expectedHeaders.join(", ")}</p>
            <Button
              variant="link"
              size="sm"
              className="h-auto p-0 text-primary"
              onClick={() => downloadTemplate(templateName, expectedHeaders, exampleRow)}
            >
              Download CSV template
            </Button>
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div
            className="border-2 border-dashed border-border rounded-lg p-8 text-center cursor-pointer hover:border-primary/50 transition-colors"
            onClick={() => fileInputRef.current?.click()}
          >
            <input ref={fileInputRef} type="file" accept=".csv" onChange={handleFileSelect} className="hidden" />
            <FileSpreadsheet className="h-10 w-10 mx-auto text-muted-foreground mb-3" />
            {fileName ? (
              <p className="text-sm text-foreground font-medium">{fileName}</p>
            ) : (
              <p className="text-sm text-muted-foreground">Click to select a CSV file</p>
            )}
          </div>

          {preview && preview.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm">
                {preview.length > 1 ? (
                  <CheckCircle2 className="h-4 w-4 text-success" />
                ) : (
                  <AlertCircle className="h-4 w-4 text-warning" />
                )}
                <span className="text-muted-foreground">
                  {preview.length - 1} data row(s) found
                </span>
              </div>
              <div className="max-h-48 overflow-auto border rounded-md">
                <table className="w-full text-xs">
                  <thead className="bg-muted sticky top-0">
                    <tr>
                      {preview[0].map((h, i) => (
                        <th key={i} className="px-2 py-1 text-left font-medium text-foreground">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {preview.slice(1, 6).map((row, ri) => (
                      <tr key={ri} className="border-t border-border">
                        {row.map((cell, ci) => (
                          <td key={ci} className="px-2 py-1 text-muted-foreground">{cell}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
                {preview.length > 6 && (
                  <p className="text-xs text-muted-foreground text-center py-1">
                    ... and {preview.length - 6} more rows
                  </p>
                )}
              </div>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
          <Button onClick={handleImport} disabled={!preview || preview.length < 2}>
            Import {preview && preview.length > 1 ? `${preview.length - 1} rows` : ""}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

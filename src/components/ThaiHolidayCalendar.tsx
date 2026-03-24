import { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { ChevronLeft, ChevronRight } from "lucide-react";
import {
  format,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  addMonths,
  subMonths,
  eachDayOfInterval,
  isSameMonth,
  isSameDay,
  isToday,
} from "date-fns";

export interface WorkScheduleEntry {
  date: string; // YYYY-MM-DD
  user_id: string;
  display_name: string;
}

interface ThaiHolidayCalendarProps {
  workSchedule: WorkScheduleEntry[];
}

// Official Thai public holidays 2025–2026
const thaiHolidays: Record<string, string> = {
  // 2025
  "2025-01-01": "วันขึ้นปีใหม่ (New Year's Day)",
  "2025-02-12": "วันมาฆบูชา (Makha Bucha Day)",
  "2025-04-06": "วันจักรี (Chakri Memorial Day)",
  "2025-04-13": "วันสงกรานต์ (Songkran)",
  "2025-04-14": "วันสงกรานต์ (Songkran)",
  "2025-04-15": "วันสงกรานต์ (Songkran)",
  "2025-05-01": "วันแรงงานแห่งชาติ (Labour Day)",
  "2025-05-04": "วันฉัตรมงคล (Coronation Day)",
  "2025-05-11": "วันวิสาขบูชา (Visakha Bucha Day)",
  "2025-06-03": "วันเฉลิมพระชนมพรรษาสมเด็จพระราชินี (Queen's Birthday)",
  "2025-07-09": "วันอาสาฬหบูชา (Asanha Bucha Day)",
  "2025-07-10": "วันเข้าพรรษา (Buddhist Lent Day)",
  "2025-07-28": "วันเฉลิมพระชนมพรรษา ร.10 (King's Birthday)",
  "2025-08-12": "วันแม่แห่งชาติ (Mother's Day)",
  "2025-10-13": "วันคล้ายวันสวรรคต ร.9 (King Bhumibol Memorial Day)",
  "2025-10-23": "วันปิยมหาราช (Chulalongkorn Day)",
  "2025-12-05": "วันพ่อแห่งชาติ (Father's Day)",
  "2025-12-10": "วันรัฐธรรมนูญ (Constitution Day)",
  "2025-12-31": "วันสิ้นปี (New Year's Eve)",
  // 2026
  "2026-01-01": "วันขึ้นปีใหม่ (New Year's Day)",
  "2026-03-01": "วันมาฆบูชา (Makha Bucha Day)",
  "2026-04-06": "วันจักรี (Chakri Memorial Day)",
  "2026-04-13": "วันสงกรานต์ (Songkran)",
  "2026-04-14": "วันสงกรานต์ (Songkran)",
  "2026-04-15": "วันสงกรานต์ (Songkran)",
  "2026-05-01": "วันแรงงานแห่งชาติ (Labour Day)",
  "2026-05-04": "วันฉัตรมงคล (Coronation Day)",
  "2026-05-31": "วันวิสาขบูชา (Visakha Bucha Day)",
  "2026-06-03": "วันเฉลิมพระชนมพรรษาสมเด็จพระราชินี (Queen's Birthday)",
  "2026-07-28": "วันเฉลิมพระชนมพรรษา ร.10 (King's Birthday)",
  "2026-07-29": "วันอาสาฬหบูชา (Asanha Bucha Day)",
  "2026-07-30": "วันเข้าพรรษา (Buddhist Lent Day)",
  "2026-08-12": "วันแม่แห่งชาติ (Mother's Day)",
  "2026-10-13": "วันคล้ายวันสวรรคต ร.9 (King Bhumibol Memorial Day)",
  "2026-10-23": "วันปิยมหาราช (Chulalongkorn Day)",
  "2026-12-05": "วันพ่อแห่งชาติ (Father's Day)",
  "2026-12-10": "วันรัฐธรรมนูญ (Constitution Day)",
  "2026-12-31": "วันสิ้นปี (New Year's Eve)",
};

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function getInitials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export default function ThaiHolidayCalendar({ workSchedule }: ThaiHolidayCalendarProps) {
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const calendarDays = useMemo(() => {
    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(currentMonth);
    const calStart = startOfWeek(monthStart, { weekStartsOn: 0 });
    const calEnd = endOfWeek(monthEnd, { weekStartsOn: 0 });
    return eachDayOfInterval({ start: calStart, end: calEnd });
  }, [currentMonth]);

  const scheduleByDate = useMemo(() => {
    const map: Record<string, WorkScheduleEntry[]> = {};
    workSchedule.forEach((entry) => {
      if (!map[entry.date]) map[entry.date] = [];
      map[entry.date].push(entry);
    });
    return map;
  }, [workSchedule]);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-base">Thai Holiday Calendar</CardTitle>
          <div className="flex items-center gap-1">
            <Button variant="outline" size="icon" className="h-7 w-7" onClick={() => setCurrentMonth((m) => subMonths(m, 1))}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <span className="text-sm font-medium min-w-[140px] text-center">{format(currentMonth, "MMMM yyyy")}</span>
            <Button variant="outline" size="icon" className="h-7 w-7" onClick={() => setCurrentMonth((m) => addMonths(m, 1))}>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <TooltipProvider delayDuration={200}>
          {/* Weekday headers */}
          <div className="grid grid-cols-7 mb-1">
            {WEEKDAYS.map((d) => (
              <div key={d} className="text-center text-xs font-medium text-muted-foreground py-1">
                {d}
              </div>
            ))}
          </div>

          {/* Day cells */}
          <div className="grid grid-cols-7">
            {calendarDays.map((day) => {
              const dateStr = format(day, "yyyy-MM-dd");
              const holiday = thaiHolidays[dateStr];
              const staff = scheduleByDate[dateStr] || [];
              const inMonth = isSameMonth(day, currentMonth);
              const today = isToday(day);

              return (
                <Tooltip key={dateStr}>
                  <TooltipTrigger asChild>
                    <div
                      className={`relative min-h-[56px] sm:min-h-[72px] border border-border/50 p-1 transition-colors ${
                        !inMonth ? "bg-muted/30" : "bg-card"
                      } ${holiday && inMonth ? "bg-destructive/5" : ""}`}
                    >
                      {/* Date number */}
                      <span
                        className={`text-xs font-medium inline-flex items-center justify-center h-5 w-5 rounded-full ${
                          today
                            ? "bg-warning text-warning-foreground"
                            : holiday && inMonth
                            ? "text-destructive"
                            : !inMonth
                            ? "text-muted-foreground/40"
                            : "text-card-foreground"
                        }`}
                      >
                        {format(day, "d")}
                      </span>

                      {/* Staff avatars */}
                      {inMonth && staff.length > 0 && (
                        <div className="flex flex-wrap gap-0.5 mt-0.5">
                          {staff.slice(0, 3).map((s) => (
                            <span
                              key={s.user_id}
                              className="inline-flex items-center justify-center h-4 w-4 sm:h-5 sm:w-5 rounded-full bg-primary/10 text-primary text-[8px] sm:text-[9px] font-medium"
                              title={s.display_name}
                            >
                              {getInitials(s.display_name)}
                            </span>
                          ))}
                          {staff.length > 3 && (
                            <span className="text-[8px] text-muted-foreground">+{staff.length - 3}</span>
                          )}
                        </div>
                      )}
                    </div>
                  </TooltipTrigger>
                  {(holiday || staff.length > 0) && inMonth && (
                    <TooltipContent side="top" className="max-w-[220px]">
                      {holiday && <p className="text-xs font-medium text-destructive">{holiday}</p>}
                      {staff.length > 0 && (
                        <p className="text-xs text-muted-foreground">
                          Staff: {staff.map((s) => s.display_name).join(", ")}
                        </p>
                      )}
                    </TooltipContent>
                  )}
                </Tooltip>
              );
            })}
          </div>

          {/* Legend */}
          <div className="flex flex-wrap gap-4 mt-3 text-xs text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <span className="inline-block h-3 w-3 rounded-full bg-warning" /> Today
            </span>
            <span className="flex items-center gap-1.5">
              <span className="inline-block h-3 w-3 rounded bg-destructive/10 border border-destructive/20" /> Holiday
            </span>
            <span className="flex items-center gap-1.5">
              <span className="inline-flex items-center justify-center h-4 w-4 rounded-full bg-primary/10 text-primary text-[8px] font-medium">AB</span> Staff
            </span>
          </div>
        </TooltipProvider>
      </CardContent>
    </Card>
  );
}

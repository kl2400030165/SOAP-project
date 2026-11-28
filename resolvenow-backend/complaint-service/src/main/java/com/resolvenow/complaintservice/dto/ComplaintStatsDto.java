package com.resolvenow.complaintservice.dto;

public class ComplaintStatsDto {
    private long total;
    private long open;
    private long inProgress;
    private long resolved;
    private long closed;
    private long escalated;

    public long getTotal() { return total; }
    public void setTotal(long total) { this.total = total; }
    public long getOpen() { return open; }
    public void setOpen(long open) { this.open = open; }
    public long getInProgress() { return inProgress; }
    public void setInProgress(long inProgress) { this.inProgress = inProgress; }
    public long getResolved() { return resolved; }
    public void setResolved(long resolved) { this.resolved = resolved; }
    public long getClosed() { return closed; }
    public void setClosed(long closed) { this.closed = closed; }
    public long getEscalated() { return escalated; }
    public void setEscalated(long escalated) { this.escalated = escalated; }
}

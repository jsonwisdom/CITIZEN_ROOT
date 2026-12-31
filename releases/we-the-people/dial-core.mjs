// Common reporting windows, not statutory deadlines or an invented historical sequence.
export const DIAL = Object.freeze({
 decades:{label:"Decades",purpose:"Long-horizon infrastructure, institutional change and historical comparison."},
 annual:{label:"Annual",purpose:"Annual budgets, reports and accountable year-over-year comparison."},
 quarterly:{label:"Quarterly",purpose:"Compare interim performance where a source actually reports quarterly."},
 monthly:{label:"Monthly",purpose:"Look for measurable operational changes, backlogs and published schedules."},
 weekly:{label:"Weekly",purpose:"Follow committee work, scheduled proceedings and verified weekly updates."},
 daily:{label:"Daily",purpose:"Compare publicly reported proceedings, official Daily Digest and available records on the legislative day."},
 hourly:{label:"Hourly",purpose:"Check for new public records and report verified changes or explicit no-change / unavailable status. Not a deadline imposed on Congress."}
});
export function delivery(event,publication,acknowledgment){
 const t=Date.parse(event),p=Date.parse(publication),a=Date.parse(acknowledgment);
 return {publicationDelaySeconds:Number.isFinite(t)&&Number.isFinite(p)&&p>=t?Math.round((p-t)/1000):null,acknowledgmentDelaySeconds:Number.isFinite(t)&&Number.isFinite(a)&&a>=t?Math.round((a-t)/1000):null};
}

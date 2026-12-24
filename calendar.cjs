const fs=require('fs'),vm=require('vm');
const root=__dirname+"/dist/";
const data=fs.readFileSync(root+'invitation.js','utf8').split('const $=')[0];
const {events,venue}=vm.runInNewContext(data+'\n;({events,venue})');
const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//3dotcreatives//NH 2027//EN','CALSCALE:GREGORIAN'];
for(const e of events){
 const start=new Date('2027-01-'+e.date+'T'+e.at+':00+05:30').toISOString().replace(/[-:]/g,'').split('.')[0]+'Z';
 lines.push('BEGIN:VEVENT','UID:nh27-nathdwara-'+e.id+'@3dotcreatives.in','DTSTAMP:20261223T170000Z','SEQUENCE:1','DTSTART:'+start,'SUMMARY:Harshita & Nikhil Ji - '+e.name[0],'LOCATION:'+venue.replaceAll(',', '\\,'),'END:VEVENT');
}
// All exported fields are ASCII. Fold the long location per RFC 5545.
fs.writeFileSync(root+'Harshita-Nikhil-Ji.ics',lines.concat('END:VCALENDAR','')
  .map(line=>line.replace(/(.{74})(?=.)/g,'$1\r\n ')).join('\r\n'));

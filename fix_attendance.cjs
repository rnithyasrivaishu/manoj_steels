const fs = require('fs');
let code = fs.readFileSync('c:/Users/Nithyasri/E-COM/client/src/pages/Attendance.jsx', 'utf8');

code = code.replace(/} else \{\s*\/\/ Create the custom staff in the backend first![\s\S]*?const updated = \[\.\.\.localProfiles, profileEntry\];\s*localStorage\.setItem\('hr_employees', JSON\.stringify\(updated\)\);\s*\}/, `} else {
        const tempId = Date.now().toString();
        const profileEntry = {
          id: \`temp_\${tempId}\`,
          backendId: null,
          name: formData.name,
          phone: formData.phone || "0000000000",
          designation: formData.designation,
          joiningDate: formData.joiningDate,
          isApiEmployee: false,
          employeeId: null,
          isCustom: true
        };
        const savedStr = localStorage.getItem('hr_employees');
        let localProfiles = savedStr ? JSON.parse(savedStr) : [];
        const updated = [...localProfiles, profileEntry];
        localStorage.setItem('hr_employees', JSON.stringify(updated));
      }`);

code = code.replace(/if \(backendEmpId\) \{\s*try \{\s*await fetch\(`\$\{API_BASE\}\/inventory\/attendance\/`, \{\s*method: 'POST',\s*headers: API_HEADERS,\s*body: JSON\.stringify\(\{\s*employee: backendEmpId,\s*date: today,\s*status: status\.toLowerCase\(\),\s*session: sessionFilter\.toLowerCase\(\)\s*\}\)\s*\}\);\s*\} catch \(err\) \{\s*console\.error\(`Failed to sync attendance for \$\{p\.id\}:`, err\);\s*\}\s*\}/g, `try {
        let payload = {
          date: today,
          status: status.toLowerCase(),
          session: sessionFilter.toLowerCase()
        };
        if (backendEmpId) payload.employee = backendEmpId;
        else payload.temporary_staff = { staff_name: p.name, phone: p.phone || "0000000000" };
        
        await fetch(\`\${API_BASE}/inventory/attendance/\`, {
          method: 'POST',
          headers: API_HEADERS,
          body: JSON.stringify(payload)
        });
      } catch (err) {
        console.error(\`Failed to sync attendance for \${p.id}:\`, err);
      }`);

code = code.replace(/const backendEmpId = profile\.employeeId;\s*if \(\!backendEmpId\) return;/, `const backendEmpId = profile.employeeId;`);

code = code.replace(/const existingRecord = apiAttendanceRecords\.find\(a => \s*a\.employee === backendEmpId && \s*a\.date === today && \s*\(a\.session === sessionFilter\.toLowerCase\(\) \|\| \(\!a\.session && sessionFilter === 'Morning'\)\)\s*\);/g, `let existingRecord;
    if (backendEmpId) {
       existingRecord = apiAttendanceRecords.find(a => a.employee === backendEmpId && a.date === today && (a.session === sessionFilter.toLowerCase() || (!a.session && sessionFilter === 'Morning')));
    } else {
       existingRecord = apiAttendanceRecords.find(a => a.temporary_staff && a.staff_name === profile.name && a.phone === profile.phone && a.date === today && (a.session === sessionFilter.toLowerCase() || (!a.session && sessionFilter === 'Morning')));
    }`);

code = code.replace(/await fetch\(`\$\{API_BASE\}\/inventory\/attendance\/`, \{\s*method: 'POST',\s*headers: API_HEADERS,\s*body: JSON\.stringify\(\{\s*employee: backendEmpId,\s*date: today,\s*status: newStatus\.toLowerCase\(\),\s*session: sessionFilter\.toLowerCase\(\)\s*\}\)\s*\}\);/g, `let payload = {
            date: today,
            status: newStatus.toLowerCase(),
            session: sessionFilter.toLowerCase()
          };
          if (backendEmpId) payload.employee = backendEmpId;
          else payload.temporary_staff = { staff_name: profile.name, phone: profile.phone || "0000000000" };
          
          await fetch(\`\${API_BASE}/inventory/attendance/\`, {
            method: 'POST',
            headers: API_HEADERS,
            body: JSON.stringify(payload)
          });`);

fs.writeFileSync('c:/Users/Nithyasri/E-COM/client/src/pages/Attendance.jsx', code);
console.log('Fixed Attendance.jsx');

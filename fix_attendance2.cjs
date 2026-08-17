const fs = require('fs');
let code = fs.readFileSync('c:/Users/Nithyasri/E-COM/client/src/pages/Attendance.jsx', 'utf8');

// First replace the custom staff creation logic in handleSaveProfile
code = code.replace(/} else \{\s*const tempId = Date\.now\(\)\.toString\(\);\s*const profileEntry = \{[\s\S]*?localStorage\.setItem\('hr_employees', JSON\.stringify\(updated\)\);\s*\}/, `} else {
        const payload = {
          temporary_staff: { staff_name: formData.name, phone: formData.phone || "0000000000" },
          date: new Date().toISOString().split('T')[0]
        };
        
        const attendanceRes = await fetch(\`\${API_BASE}/inventory/attendance/\`, {
          method: 'POST',
          headers: API_HEADERS,
          body: JSON.stringify(payload)
        });
        
        if (!attendanceRes.ok) throw new Error('Failed to create custom staff in backend.');
        
        const responseData = await attendanceRes.json();
        const tempId = Date.now().toString();
        
        const profileEntry = {
          id: \`temp_\${tempId}\`,
          backendId: responseData.data ? responseData.data.temporary_staff : null,
          name: formData.name,
          phone: formData.phone || "0000000000",
          designation: formData.designation,
          joiningDate: formData.joiningDate,
          isApiEmployee: false,
          employeeId: responseData.data ? responseData.data.temporary_staff : null,
          isCustom: true
        };
        const savedStr = localStorage.getItem('hr_employees');
        let localProfiles = savedStr ? JSON.parse(savedStr) : [];
        const updated = [...localProfiles, profileEntry];
        localStorage.setItem('hr_employees', JSON.stringify(updated));
      }`);

fs.writeFileSync('c:/Users/Nithyasri/E-COM/client/src/pages/Attendance.jsx', code);
console.log('Fixed Attendance.jsx for handleSaveProfile POST');

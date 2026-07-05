import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { db } from '@/lib/db';

// POST /api/seed — Seed demo data (run once)
export async function POST() {
  try {
    // Clean existing data
    await db.assessment.deleteMany();
    await db.application.deleteMany();
    await db.job.deleteMany();
    await db.recruiterProfile.deleteMany();
    await db.studentProfile.deleteMany();
    await db.user.deleteMany();

    // Create TPO
    const tpoPassword = await bcrypt.hash('admin123', 10);
    const tpo = await db.user.create({
      data: { email: 'tpo@college.edu', name: 'Dr. Rajesh Kumar', password: tpoPassword, role: 'TPO' },
    });

    // Create Recruiters
    const recruiter1Password = await bcrypt.hash('recruiter123', 10);
    const recruiter1User = await db.user.create({
      data: { email: 'hr@tcs.com', name: 'Priya Sharma', password: recruiter1Password, role: 'RECRUITER' },
    });
    const recruiter1 = await db.recruiterProfile.create({
      data: { userId: recruiter1User.id, company: 'TCS', designation: 'HR Lead', phone: '+91-9876543210' },
    });

    const recruiter2Password = await bcrypt.hash('recruiter123', 10);
    const recruiter2User = await db.user.create({
      data: { email: 'careers@infosys.com', name: 'Amit Patel', password: recruiter2Password, role: 'RECRUITER' },
    });
    const recruiter2 = await db.recruiterProfile.create({
      data: { userId: recruiter2User.id, company: 'Infosys', designation: 'Talent Acquisition', phone: '+91-9876543211' },
    });

    const recruiter3Password = await bcrypt.hash('recruiter123', 10);
    const recruiter3User = await db.user.create({
      data: { email: 'hiring@wipro.com', name: 'Sneha Reddy', password: recruiter3Password, role: 'RECRUITER' },
    });
    const recruiter3 = await db.recruiterProfile.create({
      data: { userId: recruiter3User.id, company: 'Wipro', designation: 'Campus Recruiter', phone: '+91-9876543212' },
    });

    const recruiterGooglePassword = await bcrypt.hash('recruiter123', 10);
    const recruiterGoogleUser = await db.user.create({
      data: { email: 'hr@google.com', name: 'Sundar Pichai', password: recruiterGooglePassword, role: 'RECRUITER' },
    });
    const recruiterGoogle = await db.recruiterProfile.create({
      data: { userId: recruiterGoogleUser.id, company: 'Google', designation: 'Technical Recruiter', phone: '+91-9876543213' },
    });

    const recruiterMicrosoftPassword = await bcrypt.hash('recruiter123', 10);
    const recruiterMicrosoftUser = await db.user.create({
      data: { email: 'jobs@microsoft.com', name: 'Satya Nadella', password: recruiterMicrosoftPassword, role: 'RECRUITER' },
    });
    const recruiterMicrosoft = await db.recruiterProfile.create({
      data: { userId: recruiterMicrosoftUser.id, company: 'Microsoft', designation: 'Talent Sourcer', phone: '+91-9876543214' },
    });

    const recruiterAmazonPassword = await bcrypt.hash('recruiter123', 10);
    const recruiterAmazonUser = await db.user.create({
      data: { email: 'careers@amazon.com', name: 'Andy Jassy', password: recruiterAmazonPassword, role: 'RECRUITER' },
    });
    const recruiterAmazon = await db.recruiterProfile.create({
      data: { userId: recruiterAmazonUser.id, company: 'Amazon', designation: 'Recruiting Lead', phone: '+91-9876543215' },
    });

    // Create Students
    const branches = ['CSE', 'ECE', 'IT', 'ME', 'CE', 'EE'];
    const studentData = [
      { name: 'Arjun Mehta', branch: 'CSE', cgpa: 9.2, backlogs: 0, rollNo: 'CSE2024001', skills: 'Java,Python,JavaScript,React,Node.js,PostgreSQL,Docker,AWS,Git,SQL' },
      { name: 'Neha Gupta', branch: 'CSE', cgpa: 8.8, backlogs: 0, rollNo: 'CSE2024002', skills: 'Python,Machine Learning,TensorFlow,Pandas,NumPy,SQL,Data Structures,Algorithms' },
      { name: 'Rahul Verma', branch: 'CSE', cgpa: 7.5, backlogs: 1, rollNo: 'CSE2024003', skills: 'JavaScript,React,HTML,CSS,Node.js,MongoDB,Git' },
      { name: 'Kavya Nair', branch: 'ECE', cgpa: 9.0, backlogs: 0, rollNo: 'ECE2024001', skills: 'Python,C,Matlab,SQL,VHDL,Verilog,Embedded Systems,Git' },
      { name: 'Vikram Singh', branch: 'ECE', cgpa: 8.1, backlogs: 0, rollNo: 'ECE2024002', skills: 'C,C++,Python,Arduino,SQL,Linux,Git' },
      { name: 'Priya Iyer', branch: 'IT', cgpa: 8.6, backlogs: 0, rollNo: 'IT2024001', skills: 'Java,Python,SQL,React,Angular,Node.js,PostgreSQL,Docker,Git' },
      { name: 'Aditya Joshi', branch: 'IT', cgpa: 7.9, backlogs: 0, rollNo: 'IT2024002', skills: 'JavaScript,React,Node.js,MongoDB,Express,Git' },
      { name: 'Riya Sharma', branch: 'CSE', cgpa: 9.5, backlogs: 0, rollNo: 'CSE2024004', skills: 'Java,Python,JavaScript,TypeScript,React,Next.js,Node.js,Express,PostgreSQL,Redis,Docker,Kubernetes,AWS,Git,Data Structures,Algorithms,System Design' },
      { name: 'Karthik Raman', branch: 'ME', cgpa: 8.3, backlogs: 0, rollNo: 'ME2024001', skills: 'Python,SQL,AutoCAD,SolidWorks,Matlab,C,ANSYS,Git' },
      { name: 'Ananya Das', branch: 'CSE', cgpa: 7.2, backlogs: 2, rollNo: 'CSE2024005', skills: 'HTML,CSS,JavaScript,PHP,MySQL,Git' },
      { name: 'Deepak Kumar', branch: 'CE', cgpa: 7.8, backlogs: 0, rollNo: 'CE2024001', skills: 'Python,SQL,AutoCAD,Staad Pro,Matlab,Git' },
      { name: 'Meera Pillai', branch: 'ECE', cgpa: 8.9, backlogs: 0, rollNo: 'ECE2024003', skills: 'Python,C++,SQL,VHDL,Embedded Systems,Linux,Git,Docker' },
      { name: 'Siddharth Rao', branch: 'CSE', cgpa: 6.8, backlogs: 0, rollNo: 'CSE2024006', skills: 'Java,SQL,HTML,CSS,JavaScript,Git' },
      { name: 'Pooja Agarwal', branch: 'IT', cgpa: 9.1, backlogs: 0, rollNo: 'IT2024003', skills: 'Python,Java,SQL,Machine Learning,Deep Learning,PyTorch,Pandas,NumPy,Scikit-learn,React,Node.js,PostgreSQL,Git' },
      { name: 'Rohit Gupta', branch: 'EE', cgpa: 7.6, backlogs: 1, rollNo: 'EE2024001', skills: 'Python,SQL,MATLAB,C,Linux,Git' },
      { name: 'Shruti Mishra', branch: 'CSE', cgpa: 8.4, backlogs: 0, rollNo: 'CSE2024007', skills: 'Java,Python,JavaScript,React,Spring Boot,MySQL,Redis,Docker,Git,Agile' },
      { name: 'Nikhil Pandey', branch: 'ME', cgpa: 7.0, backlogs: 0, rollNo: 'ME2024002', skills: 'C,Python,SQL,AutoCAD,MATLAB,Git' },
      { name: 'Tanvi Deshmukh', branch: 'ECE', cgpa: 8.7, backlogs: 0, rollNo: 'ECE2024004', skills: 'Python,C++,VHDL,Verilog,SQL,Embedded Systems,Linux,Docker,Git' },
      { name: 'Harsh Vardhan', branch: 'CSE', cgpa: 6.5, backlogs: 3, rollNo: 'CSE2024008', skills: 'HTML,CSS,JavaScript,PHP,Git' },
      { name: 'Ishita Banerjee', branch: 'IT', cgpa: 8.0, backlogs: 0, rollNo: 'IT2024004', skills: 'Java,Python,SQL,React,Angular,Docker,AWS,Git' },
      { name: 'Rohith Rohan', branch: 'CSE', cgpa: 9.0, backlogs: 0, rollNo: 'CSE2024999', skills: 'Java,Python,JavaScript,React,Node.js,SQL,HTML,CSS', isCustom: true, email: 'rohithrohan2164@gamial.com' },
      { name: 'Rohith Rohan', branch: 'CSE', cgpa: 9.0, backlogs: 0, rollNo: 'CSE2024998', skills: 'Java,Python,JavaScript,React,Node.js,SQL,HTML,CSS', isCustom: true, email: 'rohithrohan2164@gmail.com' },
    ];

    const studentPassword = await bcrypt.hash('student123', 10);
    const students: Array<{ id: string; branch: string; cgpa: number; backlogs: number }> = [];

    for (let i = 0; i < studentData.length; i++) {
      const s = studentData[i];
      const email = (s as any).isCustom ? (s as any).email : `${s.rollNo.toLowerCase()}@college.edu`;
      const password = (s as any).isCustom ? await bcrypt.hash('rohithrohan2164', 10) : studentPassword;
      const user = await db.user.create({
        data: {
          email,
          name: s.name,
          password,
          role: 'STUDENT',
        },
      });
      const profile = await db.studentProfile.create({
        data: {
          userId: user.id,
          rollNo: s.rollNo,
          branch: s.branch,
          cgpa: s.cgpa,
          backlogs: s.backlogs,
          semester: 6,
          phone: `+91-${9000000000 + i}`,
          extractedSkills: (s as Record<string, string>).skills || '',
        },
      });
      students.push({ id: profile.id, branch: profile.branch, cgpa: profile.cgpa, backlogs: profile.backlogs, rollNo: profile.rollNo });
    }

    // Create Jobs
    const jobsData = [
      { title: 'Software Engineer', company: 'TCS', postedById: recruiter1.id, minCgpa: 7.0, maxBacklogs: 0, eligibleBranches: 'CSE,IT,ECE', packageLPA: 7.0, location: 'Bangalore', description: 'Full-stack development role with focus on cloud-native applications. Work on enterprise-scale projects using Java, Angular, and microservices architecture.' },
      { title: 'Systems Engineer', company: 'Infosys', postedById: recruiter2.id, minCgpa: 6.5, maxBacklogs: 2, eligibleBranches: 'CSE,IT,ECE,ME,CE,EE', packageLPA: 5.5, location: 'Hyderabad', description: 'Systems engineering role involving infrastructure management, DevOps practices, and application support for global clients.' },
      { title: 'Data Analyst', company: 'Wipro', postedById: recruiter3.id, minCgpa: 8.0, maxBacklogs: 0, eligibleBranches: 'CSE,IT', packageLPA: 8.0, location: 'Pune', description: 'Data analytics role focused on business intelligence, data visualization, and machine learning model deployment.' },
      { title: 'Software Engineer', company: 'Google', postedById: recruiterGoogle.id, minCgpa: 8.5, maxBacklogs: 0, eligibleBranches: 'CSE,IT,ECE', packageLPA: 35.0, location: 'Bangalore', description: 'Work on Google Cloud platform or Search infrastructure. Requires solid foundations in algorithms, system design, and distributed systems.' },
      { title: 'Software Engineer - Intern', company: 'Microsoft', postedById: recruiterMicrosoft.id, minCgpa: 8.0, maxBacklogs: 0, eligibleBranches: 'CSE,IT,ECE', packageLPA: 24.0, location: 'Hyderabad', description: 'Join the Azure team to build scalable services. Leverage C#, C++, Python, and Java to deliver high-quality platform features.' },
      { title: 'Cloud Support Associate', company: 'Amazon', postedById: recruiterAmazon.id, minCgpa: 7.0, maxBacklogs: 1, eligibleBranches: 'CSE,IT,ECE,EE', packageLPA: 12.0, location: 'Chennai', description: 'Provide world-class support to customers using AWS. Troubleshoot cloud systems, networking, databases, and Linux environments.' },
    ];

    const jobs: Array<{ id: string; minCgpa: number; maxBacklogs: number; eligibleBranches: string }> = [];

    for (const j of jobsData) {
      const job = await db.job.create({
        data: {
          postedById: j.postedById,
          title: j.title,
          company: j.company,
          minCgpa: j.minCgpa,
          maxBacklogs: j.maxBacklogs,
          eligibleBranches: j.eligibleBranches,
          packageLPA: j.packageLPA,
          location: j.location,
          description: j.description,
          deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        },
      });
      jobs.push({ id: job.id, minCgpa: job.minCgpa, maxBacklogs: job.maxBacklogs, eligibleBranches: job.eligibleBranches });
    }

    // Create Applications with varied statuses
    const statusOptions = ['APPLIED', 'SHORTLISTED', 'INTERVIEW', 'PLACED', 'REJECTED'];
    let appCount = 0;

    for (const job of jobs) {
      const branches = job.eligibleBranches.split(',');
      for (const student of students) {
        // Skip auto-applying for Rohith so they can test the application and assessment flow manually
        if ((student as any).rollNo === 'CSE2024999' || (student as any).rollNo === 'CSE2024998') {
          continue;
        }
        if (
          student.cgpa >= job.minCgpa &&
          student.backlogs <= job.maxBacklogs &&
          branches.includes(student.branch)
        ) {
          const statusIdx = appCount % 5;
          await db.application.create({
            data: {
              studentId: student.id,
              jobId: job.id,
              status: statusOptions[statusIdx],
            },
          });
          appCount++;
        }
      }
    }

    return NextResponse.json({
      success: true,
      message: 'Database seeded with demo data',
      stats: {
        users: 1 + 6 + studentData.length,
        students: studentData.length,
        recruiters: 6,
        jobs: jobs.length,
        applications: appCount,
      },
      demoAccounts: {
        tpo: { email: 'tpo@college.edu', password: 'admin123' },
        recruiter: { email: 'hr@tcs.com', password: 'recruiter123' },
        student: { email: 'cse2024001@college.edu', password: 'student123' },
        customStudent: { email: 'rohithrohan2164@gamial.com', password: 'rohithrohan2164' }
      },
    });
  } catch (error) {
    console.error('Seed error:', error);
    return NextResponse.json({ error: 'Seed failed', details: String(error) }, { status: 500 });
  }
}
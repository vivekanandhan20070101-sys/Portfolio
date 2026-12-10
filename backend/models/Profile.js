import mongoose from 'mongoose';

const ProfileSchema = new mongoose.Schema({
  name: { type: String, default: 'Vivekanandhan S.' },
  title: { type: String, default: 'Aspiring Software Developer' },
  tagline: { type: String, default: 'Information Technology Student | Technology Enthusiast | Software Developer Fresher' },
  intro: { type: String, default: "Hello, I'm Vivekanandhan S., an aspiring software developer and Information Technology student passionate about building innovative software, exploring artificial intelligence, and developing real-world technology solutions." },
  about: { type: String, default: '' },
  goals: { type: String, default: '' },
  strengths: { type: [String], default: [] },
  interests: { type: [String], default: [] },
  college: { type: String, default: 'Nandha College of Technology' },
  course: { type: String, default: 'Information Technology' },
  location: { type: String, default: 'Erode, Tamil Nadu, India' },
  academicYear: { type: String, default: '' },
  graduationYear: { type: String, default: '' },
  marks: { type: String, default: '' },
  email: { type: String, default: 'vivekanandhan20070101@gmail.com' },
  phone: { type: String, default: '+91 6383857933' },
  linkedinUrl: { type: String, default: 'https://www.linkedin.com/in/vivekanandhan-s-0bb7b3379/' },
  githubUrl: { type: String, default: 'https://github.com/vivekanandhan20070101-sys' },
  photoUrl: { type: String, default: '' },
}, { timestamps: true });

export const Profile = mongoose.models.Profile || mongoose.model('Profile', ProfileSchema);
export default Profile;

import bcrypt from 'bcryptjs';
import { Profile, Project, Skill, Admin } from '../models/index.js';
import { slugify } from '../utils/helpers.js';

/**
 * Env-gated first-admin bootstrap (used on hosted deployments like Render):
 * if ADMIN_EMAIL + ADMIN_PASSWORD (>= 10 chars) are set in the environment
 * and no admin exists yet, create that admin. No-op otherwise and on every
 * subsequent boot. Remove ADMIN_PASSWORD from the environment afterwards.
 */
export async function ensureBootstrapAdmin() {
  const email = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD || '';
  if (!email || password.length < 10) return;
  try {
    if (await Admin.exists({ email })) return;
    if ((await Admin.countDocuments()) > 0) {
      console.log('[bootstrap] Admin accounts already exist -- skipping env bootstrap.');
      return;
    }
    const passwordHash = await bcrypt.hash(password, 12);
    await Admin.create({ name: (process.env.ADMIN_NAME || 'Admin').trim() || 'Admin', email, passwordHash });
    console.log(`[bootstrap] First admin created for ${email} from environment. You can now remove ADMIN_PASSWORD.`);
  } catch (err) {
    console.error('[bootstrap] Admin bootstrap failed:', err.message);
  }
}

/**
 * Idempotent demo seed: creates the profile, skill categories and the three
 * known projects the first time the server runs. Everything is editable in
 * the admin dashboard. No certificates are seeded (never invent credentials).
 */
export async function seedDefaults() {
  if ((await Profile.countDocuments()) === 0) {
    await Profile.create({
      about: 'I am an Information Technology student at Nandha College of Technology, Erode, with a strong interest in software development, artificial intelligence, IoT and cybersecurity. I enjoy learning by building -- from hardware prototypes that react to the physical world, to voice-driven AI assistants and secure web applications.',
      goals: 'To grow into a full-stack software developer who builds secure, useful and well-crafted products, and to keep deepening my skills in AI, cloud computing and cybersecurity along the way.',
      strengths: ['Problem solving', 'Quick learner', 'Building hardware + software prototypes', 'Interest in AI & cybersecurity'],
      interests: ['Artificial Intelligence', 'Internet of Things', 'Cybersecurity', 'Cloud Computing', 'Full-Stack Development'],
    });
  }

  if ((await Skill.countDocuments()) === 0) {
    const groups = {
      Programming: ['Java', 'Python', 'JavaScript'],
      'Frontend Development': ['HTML5', 'CSS3', 'React.js', 'Tailwind CSS'],
      'Backend Development': ['Node.js', 'Express.js'],
      Database: ['MySQL', 'MongoDB'],
      'Cloud & Tools': ['AWS', 'Git', 'GitHub', 'VS Code', 'Eclipse', 'Arduino IDE'],
      Interests: ['Artificial Intelligence', 'Internet of Things', 'Cybersecurity', 'Cloud Computing', 'Full-Stack Development'],
    };
    const docs = [];
    Object.entries(groups).forEach(([category, names]) =>
      names.forEach((name, i) => docs.push({ category, name, order: i })));
    await Skill.insertMany(docs);
  }

  if ((await Project.countDocuments()) === 0) {
    await Project.insertMany([
      {
        title: 'SHOPSHIELD AI X',
        slug: slugify('SHOPSHIELD AI X'),
        category: 'AI / Cybersecurity / Web Development',
        description: 'An AI-focused cybersecurity web application project designed to explore security-related analysis and intelligent web experiences.',
        longDescription: 'SHOPSHIELD AI X is an AI-focused cybersecurity web application project. It is currently in development and explores how intelligent interfaces can support security-related analysis on the web. Details will be updated here as the project progresses.',
        features: [],
        technologies: ['React', 'Vite', 'Tailwind CSS'],
        status: 'In Development', isPublished: true, isFeatured: true, order: 1,
      },
      {
        title: 'IoT-Based Landslide Monitoring and Early Warning Hardware System',
        slug: slugify('IoT-Based Landslide Monitoring and Early Warning Hardware System'),
        category: 'Embedded Systems / IoT',
        description: 'An educational hardware prototype that monitors environmental conditions using an ESP8266 NodeMCU, soil moisture sensor, rain sensor, MPU6050, LCD, LEDs, and buzzer to demonstrate local warning alerts.',
        longDescription: 'This is an educational hardware prototype built to demonstrate environmental monitoring and local alerting. An ESP8266 NodeMCU reads a soil moisture sensor, rain sensor and MPU6050 (tilt/motion), shows readings on an I2C LCD, and triggers LED/buzzer warnings when thresholds are crossed.\n\nImportant: this is a learning prototype for demonstrating the concepts -- it is NOT a certified landslide prediction system and must not be relied upon for safety decisions.',
        features: ['ESP8266 NodeMCU sensor node', 'Soil moisture + rain sensing', 'MPU6050 tilt/motion detection', 'I2C LCD local display', 'LED and buzzer warning alerts', 'Educational prototype only -- not a certified prediction system'],
        technologies: ['ESP8266 NodeMCU', 'Arduino IDE', 'MPU6050', 'Soil Moisture Sensor', 'Rain Sensor', 'I2C LCD'],
        status: 'Prototype', isPublished: true, isFeatured: true, order: 2,
      },
      {
        title: 'JARVIS Personal AI Assistant',
        slug: slugify('JARVIS Personal AI Assistant'),
        category: 'Artificial Intelligence / Python',
        description: 'A personal AI assistant project using voice interaction and a locally hosted language model.',
        longDescription: 'JARVIS is a personal AI assistant built in Python. It listens to voice commands, processes them with a locally hosted language model (Qwen2.5 1.5B via Ollama), and responds with a synthesized voice.',
        features: ['Voice input with SpeechRecognition', 'Local LLM responses via Ollama (Qwen2.5 1.5B)', 'Text-to-speech replies with pyttsx3'],
        technologies: ['Python', 'SpeechRecognition', 'pyttsx3', 'sounddevice', 'Ollama', 'Qwen2.5 1.5B'],
        status: 'Prototype', isPublished: true, isFeatured: true, order: 3,
      },
    ]);
  }
}

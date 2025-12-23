# **App Name**: VisionFit AI

## Core Features:

- Camera-Based Exercise Detection: Detect 21 gym exercises using real-time camera input and pose estimation. This includes exercises like barbell curls, bench press, squats, and deadlifts.
- Rule-Based Form Correction: Provide real-time posture feedback based on biomechanical rules (joint angles, body alignment) without using ML. Highlight incorrect joints in red.
- Rep Counting: Count repetitions automatically using a state-machine approach, identifying start and end positions for each exercise. Avoid counting false reps.
- Real-Time Visual Feedback: Display exercise name, rep count, and form status (GOOD/WRONG) on-screen during workouts, and generate text-to-speech prompts to keep the user informed.
- AI-Powered Voice Coaching: Use the OpenAI API to generate personalized voice coaching prompts and motivational messages for users, acting as a supportive and knowledgeable personal trainer tool.
- User Authentication and Data Storage: Securely store user workout data, progress, and preferences using Firebase authentication and Cloud Functions.
- Personalized Workout Feedback: Analyze user's workout performance and generate natural-language explanations using the OpenAI API for insights and improvement.

## Style Guidelines:

- Primary color: Deep purple (#673AB7) to convey sophistication and energy, echoing high-performance fitness brands.
- Background color: Dark grey (#212121), a desaturated hue similar to the primary color, creating a modern and immersive environment that highlights workout elements.
- Accent color: Vibrant cyan (#00BCD4) to draw attention to key interactive elements and feedback messages, ensuring users can easily follow guidance.
- Body and headline font: 'Inter', a sans-serif, offering a modern and neutral look suitable for both headlines and body text.
- Use minimalist icons with rounded edges to represent different exercises and settings, maintaining a clean and modern aesthetic.
- Full-screen camera view with overlaid skeleton tracking. Floating rep counter and clear exercise feedback messages at the bottom, ensuring ease of use.
- Subtle animations for rep counting and form correction feedback, enhancing user engagement without being distracting.
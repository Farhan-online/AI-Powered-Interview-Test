import mongoose from 'mongoose';

const questionFeedbackSchema = new mongoose.Schema({
    questionText: String,
    type: { type: String, enum: ['Technical', 'Behavioral', 'HR'] },
    userAnswer: String,
    score: { type: Number, min: 0, max: 100 },
    strengths: [String],
    weaknesses: [String],
    suggestion: String,
});

const interviewSessionSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
            index: true,
        },
        jobRole: {
            type: String,
            required: [true, 'Job role is required'],
            trim: true,
        },
        jobDescription: {
            type: String,
            required: [true, 'Job description is required'],
        },
        resumeText: {
            type: String,
            default: '',
        },
        questions: [
            {
                text: String,
                type: { type: String, enum: ['Technical', 'Behavioral', 'HR'] },
            },
        ],
        answers: [questionFeedbackSchema],
        overallScore: { type: Number, min: 0, max: 100, default: 0 },
        communicationScore: { type: Number, min: 0, max: 100, default: 0 },
        summary: { type: String, default: '' },
        status: {
            type: String,
            enum: ['questions_generated', 'submitted', 'evaluated'],
            default: 'questions_generated',
        },
    },
    { timestamps: true }
);

export default mongoose.model('InterviewSession', interviewSessionSchema);

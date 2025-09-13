# FinanceWise AI

FinanceWise AI is an intelligent personal finance dashboard designed to give you a clear and insightful overview of your financial health. It combines a modern, user-friendly interface with a powerful AI assistant to help you track your spending, manage your assets, and achieve your financial goals.

## Features

- **Financial Overview:** A comprehensive dashboard displaying key metrics like net worth, total assets, liabilities, and credit score.
- **Income vs. Expenses:** Visualize your cash flow over the last three months with an easy-to-read bar chart.
- **Spending Analysis:** A pie chart breaks down your top spending categories to help you understand where your money is going.
- **Investment Portfolio:** See your investment allocation across different asset types (Stocks, Mutual Funds, Bonds) and view your top-performing investments.
- **AI-Powered Assistant:** Chat with "FinanceWise," an AI assistant that can answer questions about your financial data in natural language.
- **Data Privacy Controls:** You have full control over what data the AI assistant can access via a simple permissions panel.
- **Transaction History:** A dedicated page to view a complete, sorted list of all your past transactions.
- **Secure Authentication:** User accounts are managed securely using Firebase Authentication.
- **Profile Management:** View and manage your financial data, including adding or removing assets.

## Tech Stack

- **Framework:** [Next.js](https://nextjs.org/) (with App Router)
- **Language:** [TypeScript](https://www.typescriptlang.org/)
- **Styling:** [Tailwind CSS](https://tailwindcss.com/)
- **UI Components:** [ShadCN UI](https://ui.shadcn.com/)
- **AI/Generative:** [Genkit](https://firebase.google.com/docs/genkit)
- **Backend & Database:** [Firebase](https://firebase.google.com/) (Authentication & Firestore)
- **Charts:** [Recharts](https://recharts.org/)
- **Forms:** [React Hook Form](https://react-hook-form.com/) & [Zod](https://zod.dev/)

## Getting Started

Follow these instructions to get the project up and running on your local machine.

### Prerequisites

- Node.js (v18 or later)
- npm or yarn

### Installation & Setup

1.  **Clone the repository:**
    ```bash
    git clone <your-repository-url>
    cd <project-directory>
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    ```

3.  **Set up Firebase:**
    - The project is pre-configured to connect to a Firebase project. The configuration is located in `src/lib/firebase.ts`.
    - Ensure your Firebase project has **Authentication** (with Email/Password provider enabled) and **Firestore** enabled.

4.  **Set up Environment Variables:**
    - This project uses Genkit, which requires a Google AI API key. Create a `.env` file in the root of the project and add your API key:
      ```
      GEMINI_API_KEY=your_google_ai_api_key_here
      ```
    - You can obtain a key from [Google AI Studio](https://aistudio.google.com/app/apikey).

### Running the Application

This project requires two processes to be run concurrently: the Next.js development server and the Genkit development server.

1.  **Start the Next.js development server:**
    ```bash
    npm run dev
    ```
    This will start the web application, typically on `http://localhost:9002`.

2.  **Start the Genkit development server:**
    In a separate terminal, run:
    ```bash
    npm run genkit:dev
    ```
    This starts the Genkit server, which the Next.js application communicates with for AI functionalities.

After both servers are running, you can access the application in your browser. You will need to sign up for a new account to get started.

## AI Model and Tools Explained

The AI capabilities of FinanceWise are powered by **Genkit**, Google's open-source framework for building AI-powered applications.

### Core AI Flow: `generateFinancialInsights`

The central AI functionality is located in `src/ai/flows/generate-financial-insights.ts`. This file defines the Genkit flow responsible for answering the user's financial questions.

#### How It Works

1.  **Input:** The flow takes two arguments:
    - `query`: The user's question as a natural language string.
    - `financialData`: A JSON string containing the user's financial data, filtered according to the permissions they have granted in the UI.

2.  **System Instruction:** A system prompt is provided to the AI model to define its persona and primary goal:
    > "You are an expert AI-powered personal finance assistant named FinanceWise. Your goal is to provide clear, actionable, and user-friendly financial insights based ONLY on the data provided. Present the information in a clear, non-technical language. Use markdown for formatting."

3.  **Model:** The flow uses the `googleai/gemini-2.5-flash` model via the `ai.generate()` function. This is a fast and capable model suitable for chat and summarization tasks.

4.  **Prompting:** The user's query and their financial data are combined into a single prompt that is sent to the Gemini model.

5.  **Output:** The model's response is a string, which can include markdown for rich formatting (like lists, bold text, etc.). This response is then displayed directly in the chat interface.

This straightforward approach allows the AI to provide relevant, context-aware answers while respecting the user's data privacy settings, as the AI only ever sees the data it is explicitly given permission to access.

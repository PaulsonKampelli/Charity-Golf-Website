/**
 * Mock notification service for "Digital Heroes"
 * In production, this would integrate with Resend, SendGrid, or AWS SES.
 */

export const sendNotification = async (to: string, subject: string, body: string) => {
  console.log(`📧 [MOCK EMAIL] To: ${to} | Subject: ${subject}`)
  console.log(`Content: ${body}`)
  
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 500))
  
  return { success: true }
}

export const notifyWinner = async (userEmail: string, prize: number) => {
  return sendNotification(
    userEmail,
    '🎉 You matched the draw numbers!',
    `Congratulations! You have won $${prize.toFixed(2)}. Please log in to your dashboard to upload your verification proof.`
  )
}

export const notifyDrawResults = async (userEmail: string) => {
  return sendNotification(
    userEmail,
    '📊 Monthly Draw Results are In!',
    `The results for this month's draw have been published. Check your dashboard to see if your scores matched the winning numbers.`
  )
}

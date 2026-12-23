import { PrismaClient } from '@prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'
import pg from 'pg'
import dotenv from 'dotenv'
dotenv.config()

async function main() {
  console.log('--- Database Persistence Test (Prisma 7) ---')
  const connectionString = process.env.DATABASE_URL
  if (!connectionString) throw new Error('DATABASE_URL is missing')

  const pool = new pg.Pool({ connectionString })
  const adapter = new PrismaPg(pool)
  const prisma = new PrismaClient({ adapter })

  // 1. Create a test user
  const testId = 'test-user-' + Date.now()
  console.log(`Checking if we can create a user: ${testId}`)
  
  const user = await prisma.user.create({
    data: {
      id: testId,
      email: `test-${Date.now()}@example.com`,
      name: 'Test Persistent User',
      subscriptionTier: 'Free',
    },
  })
  console.log('✅ User created successfully:', user.id)

  // 2. Create a test prompt for this user
  console.log('Creating a test prompt...')
  const prompt = await prisma.prompt.create({
    data: {
      userId: user.id,
      inputPrompt: 'Is the database working with Prisma 7 adapters?',
      lastMessage: 'Yes, it is!',
    },
  })
  console.log('✅ Prompt created successfully:', prompt.id)

  // 3. Query the data back
  console.log('Querying the data back...')
  const fetchedUser = await prisma.user.findUnique({
    where: { id: testId },
    include: { prompts: true }
  })

  if (fetchedUser && fetchedUser.prompts.length > 0) {
    console.log('🏆 TEST PASSED: Data was stored and retrieved successfully!')
    console.log(`User: ${fetchedUser.name}, Prompts count: ${fetchedUser.prompts.length}`)
  } else {
    console.log('❌ TEST FAILED: Could not retrieve the stored data.')
  }

  // 4. Cleanup
  console.log('Cleaning up test data...')
  await prisma.user.delete({ where: { id: testId } })
  console.log('✅ Cleaned up successfully.')

  await prisma.$disconnect()
  await pool.end()
}

main()
  .catch((e) => {
    console.error('--- TEST FAILED ---')
    console.error(e)
    process.exit(1)
  })

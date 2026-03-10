import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const SYSTEM_CATEGORIES = [
  { name: 'Salary', icon: 'briefcase', color: '#22c55e', type: 'income' as const },
  { name: 'Freelance', icon: 'laptop', color: '#06b6d4', type: 'income' as const },
  { name: 'Investments', icon: 'trending-up', color: '#8b5cf6', type: 'income' as const },
  { name: 'Other Income', icon: 'plus-circle', color: '#14b8a6', type: 'income' as const },
  { name: 'Food & Dining', icon: 'utensils', color: '#f97316', type: 'expense' as const },
  { name: 'Transport', icon: 'car', color: '#3b82f6', type: 'expense' as const },
  { name: 'Housing', icon: 'home', color: '#ef4444', type: 'expense' as const },
  { name: 'Utilities', icon: 'zap', color: '#eab308', type: 'expense' as const },
  { name: 'Entertainment', icon: 'film', color: '#ec4899', type: 'expense' as const },
  { name: 'Shopping', icon: 'shopping-bag', color: '#a855f7', type: 'expense' as const },
  { name: 'Health', icon: 'heart', color: '#10b981', type: 'expense' as const },
  { name: 'Education', icon: 'book', color: '#6366f1', type: 'expense' as const },
  { name: 'Subscriptions', icon: 'repeat', color: '#f43f5e', type: 'expense' as const },
  { name: 'Travel', icon: 'plane', color: '#0ea5e9', type: 'expense' as const },
  { name: 'Other Expenses', icon: 'more-horizontal', color: '#78716c', type: 'expense' as const },
];

async function main() {
  console.log('🌱 Seeding database...\n');

  // Create demo user
  const passwordHash = await bcrypt.hash('Demo1234', 12);

  const user = await prisma.user.upsert({
    where: { email: 'demo@finflow.app' },
    update: {},
    create: {
      email: 'demo@finflow.app',
      name: 'Demo User',
      passwordHash,
      currencyDefault: 'USD',
      subscription: {
        create: { plan: 'free', status: 'active' },
      },
    },
  });

  console.log(`✅ User created: ${user.email}`);

  // Create system categories for the user
  for (let i = 0; i < SYSTEM_CATEGORIES.length; i++) {
    await prisma.category.upsert({
      where: {
        id: `system-cat-${i}`,
      },
      update: {},
      create: {
        id: `system-cat-${i}`,
        ...SYSTEM_CATEGORIES[i],
        userId: user.id,
        isSystem: true,
        sortOrder: i,
      },
    });
  }

  console.log(`✅ ${SYSTEM_CATEGORIES.length} system categories created`);

  // Create demo accounts
  const checkingAccount = await prisma.account.upsert({
    where: { id: 'demo-account-checking' },
    update: {},
    create: {
      id: 'demo-account-checking',
      userId: user.id,
      name: 'Main Checking',
      type: 'checking',
      balance: 5420.50,
      currency: 'USD',
      color: '#3b82f6',
      icon: 'building',
    },
  });

  const savingsAccount = await prisma.account.upsert({
    where: { id: 'demo-account-savings' },
    update: {},
    create: {
      id: 'demo-account-savings',
      userId: user.id,
      name: 'Savings',
      type: 'savings',
      balance: 12800.00,
      currency: 'USD',
      color: '#22c55e',
      icon: 'piggy-bank',
    },
  });

  console.log('✅ Demo accounts created');

  // Create sample transactions
  const sampleTransactions = [
    { accountId: checkingAccount.id, categoryId: 'system-cat-0', type: 'income' as const, amount: 4200, description: 'Monthly Salary', transactionDate: new Date('2026-03-01') },
    { accountId: checkingAccount.id, categoryId: 'system-cat-4', type: 'expense' as const, amount: 85.50, description: 'Grocery shopping', transactionDate: new Date('2026-03-02') },
    { accountId: checkingAccount.id, categoryId: 'system-cat-5', type: 'expense' as const, amount: 45.00, description: 'Gas station fill-up', transactionDate: new Date('2026-03-03') },
    { accountId: checkingAccount.id, categoryId: 'system-cat-6', type: 'expense' as const, amount: 1200.00, description: 'Monthly rent', transactionDate: new Date('2026-03-01') },
    { accountId: checkingAccount.id, categoryId: 'system-cat-7', type: 'expense' as const, amount: 120.00, description: 'Electricity bill', transactionDate: new Date('2026-03-05') },
    { accountId: checkingAccount.id, categoryId: 'system-cat-8', type: 'expense' as const, amount: 14.99, description: 'Netflix subscription', transactionDate: new Date('2026-03-01') },
    { accountId: checkingAccount.id, categoryId: 'system-cat-9', type: 'expense' as const, amount: 65.00, description: 'New headphones', transactionDate: new Date('2026-03-07') },
    { accountId: checkingAccount.id, categoryId: 'system-cat-4', type: 'expense' as const, amount: 32.00, description: 'Lunch with colleagues', transactionDate: new Date('2026-03-08') },
    { accountId: savingsAccount.id, categoryId: 'system-cat-2', type: 'income' as const, amount: 150.00, description: 'Investment dividends', transactionDate: new Date('2026-03-05') },
    { accountId: checkingAccount.id, categoryId: 'system-cat-1', type: 'income' as const, amount: 500.00, description: 'Freelance project payment', transactionDate: new Date('2026-03-09') },
  ];

  for (const tx of sampleTransactions) {
    await prisma.transaction.create({ data: tx });
  }

  console.log(`✅ ${sampleTransactions.length} sample transactions created`);

  console.log('\n🎉 Seed completed successfully!');
  console.log('   Login with: demo@finflow.app / Demo1234');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

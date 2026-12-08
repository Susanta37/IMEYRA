<?php

namespace Database\Seeders;

use App\Models\Plan;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;

class RolePermissionAndAdminSeeder extends Seeder
{
    /**
     * Seed roles, permissions, default SaaS plans, and the super admin account.
     */
    public function run(): void
    {
        app()[PermissionRegistrar::class]->forgetCachedPermissions();

        $permissions = [
            'shops.approve',
            'shops.manage',
            'inventory.manage',
            'pos.create',
            'repairs.manage',
            'staff.manage',
            'reports.view',
        ];

        foreach ($permissions as $permissionName) {
            Permission::query()->firstOrCreate([
                'name' => $permissionName,
                'guard_name' => 'web',
            ]);
        }

        $rolePermissions = [
            'super_admin' => $permissions,
            'shop_owner' => [
                'shops.manage',
                'inventory.manage',
                'pos.create',
                'repairs.manage',
                'staff.manage',
                'reports.view',
            ],
            'branch_manager' => [
                'inventory.manage',
                'pos.create',
                'repairs.manage',
                'staff.manage',
                'reports.view',
            ],
            'cashier' => [
                'pos.create',
                'inventory.manage',
            ],
            'technician' => [
                'repairs.manage',
                'inventory.manage',
            ],
        ];

        foreach ($rolePermissions as $roleName => $assignedPermissions) {
            $role = Role::query()->firstOrCreate([
                'name' => $roleName,
                'guard_name' => 'web',
            ]);

            $role->syncPermissions($assignedPermissions);
        }

        $plans = [
            [
                'name' => 'Counter Starter',
                'slug' => 'counter-starter',
                'price_monthly' => 0,
                'price_yearly' => 0,
                'max_shops' => 1,
                'monthly_import_limit' => 1,
                'requires_admin_approval' => true,
                'features' => [
                    '14-Day Guided Shop Trial',
                    '1 Retail Store / Counter',
                    '1 Excel Inventory Import / Month',
                    'GST POS & 58mm/80mm Thermal Print',
                    'IMEI & Serial Number Stock Ledger',
                    'Basic Digital Repair Job Cards',
                ],
                'is_active' => true,
            ],
            [
                'name' => 'Pro Shop',
                'slug' => 'pro-shop',
                'price_monthly' => 2499,
                'price_yearly' => 1999,
                'max_shops' => 1,
                'monthly_import_limit' => 1,
                'requires_admin_approval' => false,
                'features' => [
                    'Everything in Counter Starter',
                    '1 Excel Inventory Import / Month',
                    'Automated WhatsApp Bills & Job Alerts',
                    'Spare Parts Auto-Deduction Sync',
                    'Second-Hand & Exchange Aadhaar KYC',
                    'Technician Payouts & Staff Commissions',
                    'Bajaj / TVS Finance EMI Split Tracking',
                ],
                'is_active' => true,
            ],
            [
                'name' => 'Multi-Branch Enterprise',
                'slug' => 'multi-branch-enterprise',
                'price_monthly' => 5599,
                'price_yearly' => 4499,
                'max_shops' => 10,
                'monthly_import_limit' => null,
                'requires_admin_approval' => false,
                'features' => [
                    'Up to 10 Branches & Godowns',
                    'Unlimited Excel Inventory Imports',
                    'Inter-Branch IMEI Stock Transfers',
                    'Owner Live Analytics Mobile App',
                    'Centralized Spare Parts Warehouse',
                    'Role-Based Permissions & Audit Logs',
                    'Dedicated Onboarding & Priority SLA',
                ],
                'is_active' => true,
            ],
        ];

        foreach ($plans as $planData) {
            Plan::query()->updateOrCreate(
                ['slug' => $planData['slug']],
                $planData,
            );
        }

        $admin = User::query()->updateOrCreate(
            ['email' => 'admin@saas.com'],
            [
                'name' => 'Platform Super Admin',
                'phone' => '9999999999',
                'password' => Hash::make('Password@123'),
                'email_verified_at' => now(),
                'is_active' => true,
            ],
        );

        $admin->syncRoles(['super_admin']);
    }
}

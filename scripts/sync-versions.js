#!/usr/bin/env node

/**
 * Version Synchronization Script for MedTrack Hub
 * Ensures all package.json files have consistent versions and dependencies
 */

const fs = require('fs');
const path = require('path');

// Target versions for consistency
const TARGET_VERSIONS = {
  // Core versions
  node: '>=20.0.0',
  pnpm: '>=8.0.0',
  
  // NestJS ecosystem
  '@nestjs/common': '^11.1.6',
  '@nestjs/core': '^11.1.6',
  '@nestjs/platform-express': '^11.1.6',
  '@nestjs/config': '^4.0.2',
  '@nestjs/jwt': '^11.0.0',
  '@nestjs/passport': '^11.0.5',
  '@nestjs/swagger': '^11.2.0',
  '@nestjs/terminus': '^11.0.0',
  '@nestjs/throttler': '^6.4.0',
  '@nestjs/typeorm': '^11.0.0',
  '@nestjs/axios': '^4.0.1',
  '@nestjs/cache-manager': '^3.0.1',
  '@nestjs/event-emitter': '^3.0.1',
  
  // Next.js ecosystem
  'next': '^15.4.6',
  'react': '^18.3.1',
  'react-dom': '^18.3.1',
  
  // Common dependencies
  'typescript': '^5.9.2',
  'eslint': '^9.33.0',
  'prettier': '^3.6.2',
  'jest': '^29.7.0',
  
  // Database and cache
  'pg': '^8.16.3',
  'ioredis': '^5.7.0',
  'typeorm': '^0.3.25',
  
  // Security
  'argon2': '^0.41.1',
  'jsonwebtoken': '^9.0.2',
  'passport': '^0.7.0',
  'passport-jwt': '^4.0.1',
  'helmet': '^8.1.0',
  
  // Validation
  'class-validator': '^0.14.2',
  'class-transformer': '^0.5.1',
  'joi': '^17.13.3',
  
  // Testing
  '@types/jest': '^29.5.14',
  '@testing-library/react': '^14.3.1',
  '@testing-library/jest-dom': '^6.7.0',
  '@testing-library/user-event': '^14.6.1'
};

// Files to check and update
const PACKAGE_FILES = [
  'package.json',
  'frontend/package.json',
  'backend/package.json'
];

function updatePackageVersions() {
  console.log('🔄 Starting version synchronization...\n');
  
  let updatedCount = 0;
  
  PACKAGE_FILES.forEach(filePath => {
    if (!fs.existsSync(filePath)) {
      console.log(`⚠️  Skipping ${filePath} - file not found`);
      return;
    }
    
    try {
      const packageJson = JSON.parse(fs.readFileSync(filePath, 'utf8'));
      let updated = false;
      
      console.log(`📦 Processing ${filePath}...`);
      
      // Update dependencies
      if (packageJson.dependencies) {
        Object.keys(TARGET_VERSIONS).forEach(dep => {
          if (packageJson.dependencies[dep] && packageJson.dependencies[dep] !== TARGET_VERSIONS[dep]) {
            const oldVersion = packageJson.dependencies[dep];
            packageJson.dependencies[dep] = TARGET_VERSIONS[dep];
            console.log(`  🔄 Updated ${dep}: ${oldVersion} → ${TARGET_VERSIONS[dep]}`);
            updated = true;
          }
        });
      }
      
      // Update devDependencies
      if (packageJson.devDependencies) {
        Object.keys(TARGET_VERSIONS).forEach(dep => {
          if (packageJson.devDependencies[dep] && packageJson.devDependencies[dep] !== TARGET_VERSIONS[dep]) {
            const oldVersion = packageJson.devDependencies[dep];
            packageJson.devDependencies[dep] = TARGET_VERSIONS[dep];
            console.log(`  🔄 Updated ${dep}: ${oldVersion} → ${TARGET_VERSIONS[dep]}`);
            updated = true;
          }
        });
      }
      
      // Update engines
      if (packageJson.engines) {
        if (packageJson.engines.node !== TARGET_VERSIONS.node) {
          const oldVersion = packageJson.engines.node;
          packageJson.engines.node = TARGET_VERSIONS.node;
          console.log(`  🔄 Updated node engine: ${oldVersion} → ${TARGET_VERSIONS.node}`);
          updated = true;
        }
        
        if (packageJson.engines.pnpm && packageJson.engines.pnpm !== TARGET_VERSIONS.pnpm) {
          const oldVersion = packageJson.engines.pnpm;
          packageJson.engines.pnpm = TARGET_VERSIONS.pnpm;
          console.log(`  🔄 Updated pnpm engine: ${oldVersion} → ${TARGET_VERSIONS.pnpm}`);
          updated = true;
        }
      }
      
      // Update packageManager
      if (packageJson.packageManager && packageJson.packageManager !== 'pnpm@8.15.0') {
        const oldVersion = packageJson.packageManager;
        packageJson.packageManager = 'pnpm@8.15.0';
        console.log(`  🔄 Updated packageManager: ${oldVersion} → pnpm@8.15.0`);
        updated = true;
      }
      
      if (updated) {
        // Write updated package.json
        fs.writeFileSync(filePath, JSON.stringify(packageJson, null, 2) + '\n');
        updatedCount++;
        console.log(`  ✅ Updated ${filePath}`);
      } else {
        console.log(`  ✅ ${filePath} is already up to date`);
      }
      
    } catch (error) {
      console.error(`❌ Error processing ${filePath}:`, error.message);
    }
    
    console.log('');
  });
  
  console.log(`🎉 Version synchronization complete! Updated ${updatedCount} files.`);
  
  if (updatedCount > 0) {
    console.log('\n📋 Next steps:');
    console.log('1. Run "pnpm install" to update dependencies');
    console.log('2. Run "pnpm run test" to ensure everything works');
    console.log('3. Commit the updated package.json files');
  }
}

function checkVersionConsistency() {
  console.log('🔍 Checking version consistency...\n');
  
  const versions = {};
  
  PACKAGE_FILES.forEach(filePath => {
    if (!fs.existsSync(filePath)) return;
    
    try {
      const packageJson = JSON.parse(fs.readFileSync(filePath, 'utf8'));
      const name = packageJson.name || path.basename(path.dirname(filePath));
      
      versions[name] = {
        version: packageJson.version,
        packageManager: packageJson.packageManager,
        engines: packageJson.engines,
        dependencies: packageJson.dependencies || {},
        devDependencies: packageJson.devDependencies || {}
      };
    } catch (error) {
      console.error(`❌ Error reading ${filePath}:`, error.message);
    }
  });
  
  // Check for inconsistencies
  let inconsistencies = 0;
  
  Object.keys(versions).forEach(name => {
    const pkg = versions[name];
    console.log(`📦 ${name}:`);
    console.log(`   Version: ${pkg.version}`);
    console.log(`   Package Manager: ${pkg.packageManager}`);
    console.log(`   Node Engine: ${pkg.engines?.node || 'Not specified'}`);
    
    // Check for version mismatches in common dependencies
    Object.keys(TARGET_VERSIONS).forEach(dep => {
      const depVersion = pkg.dependencies[dep] || pkg.devDependencies[dep];
      if (depVersion && depVersion !== TARGET_VERSIONS[dep]) {
        console.log(`   ⚠️  ${dep}: ${depVersion} (should be ${TARGET_VERSIONS[dep]})`);
        inconsistencies++;
      }
    });
    
    console.log('');
  });
  
  if (inconsistencies === 0) {
    console.log('✅ All versions are consistent!');
  } else {
    console.log(`⚠️  Found ${inconsistencies} version inconsistencies.`);
    console.log('Run this script with --update flag to fix them.');
  }
}

// Main execution
const args = process.argv.slice(2);

if (args.includes('--check') || args.includes('-c')) {
  checkVersionConsistency();
} else if (args.includes('--update') || args.includes('-u')) {
  updatePackageVersions();
} else {
  console.log('🔧 MedTrack Hub Version Synchronization Tool\n');
  console.log('Usage:');
  console.log('  node scripts/sync-versions.js --check    Check version consistency');
  console.log('  node scripts/sync-versions.js --update   Update versions to target');
  console.log('');
  console.log('Default action: Check version consistency');
  checkVersionConsistency();
}

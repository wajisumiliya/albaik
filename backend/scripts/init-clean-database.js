import 'dotenv/config';
import pg from 'pg';
import {readFile} from 'node:fs/promises';
import {ensureApplicationSchema} from '../src/application-schema.js';
import {COMPANY_SLUG,verifyCompanyDatabase} from '../src/company-database.js';
if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL must point to a new AL BAIK database.');
const pool=new pg.Pool({connectionString:process.env.DATABASE_URL});
try {
  const tables=await pool.query("SELECT tablename FROM pg_tables WHERE schemaname='public'");
  if(tables.rows.length){
    await verifyCompanyDatabase(pool);
    console.log('Refreshing this company installation; existing records are preserved.');
  }else{
    const client=await pool.connect();
    try{
      await client.query('BEGIN');
      await client.query(await readFile(new URL('../schema/base.sql',import.meta.url),'utf8'));
      await client.query(`CREATE TABLE public.company_installation(company_slug text PRIMARY KEY,company_name text NOT NULL,created_at timestamptz NOT NULL DEFAULT now())`);
      await client.query('INSERT INTO public.company_installation(company_slug,company_name) VALUES($1,$2)',[COMPANY_SLUG,'AL BAIK SPEED MART']);
      await client.query('COMMIT');
    }catch(error){await client.query('ROLLBACK');throw error;}finally{client.release();}
  }
  await ensureApplicationSchema(pool);
  await verifyCompanyDatabase(pool);
  console.log('AL BAIK database initialized. No employees, payroll or accounts were imported.');
}finally{await pool.end();}

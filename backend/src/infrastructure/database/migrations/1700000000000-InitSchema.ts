import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitSchema1700000000000 implements MigrationInterface {
  name = 'InitSchema1700000000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS \`users\` (
        \`id\`            VARCHAR(36)   NOT NULL,
        \`name\`          VARCHAR(100)  NOT NULL,
        \`email\`         VARCHAR(150)  NOT NULL UNIQUE,
        \`password_hash\` VARCHAR(255)  NOT NULL,
        \`role\`          ENUM('admin','client') NOT NULL DEFAULT 'client',
        \`created_at\`    DATETIME(6)   NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        \`updated_at\`    DATETIME(6)   NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
        PRIMARY KEY (\`id\`)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS \`plans\` (
        \`id\`         VARCHAR(36)   NOT NULL,
        \`name\`       VARCHAR(100)  NOT NULL,
        \`tier\`       ENUM('bronze','silver','gold') NOT NULL,
        \`price\`      DECIMAL(10,2) NOT NULL,
        \`features\`   JSON          NOT NULL,
        \`is_active\`  TINYINT(1)    NOT NULL DEFAULT 1,
        \`created_at\` DATETIME(6)   NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        \`updated_at\` DATETIME(6)   NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
        PRIMARY KEY (\`id\`)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS \`subscriptions\` (
        \`id\`         VARCHAR(36)   NOT NULL,
        \`user_id\`    VARCHAR(36)   NOT NULL,
        \`plan_id\`    VARCHAR(36)   NOT NULL,
        \`status\`     ENUM('active','expired','cancelled') NOT NULL DEFAULT 'active',
        \`start_date\` DATETIME      NOT NULL,
        \`end_date\`   DATETIME      NOT NULL,
        \`created_at\` DATETIME(6)   NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        \`updated_at\` DATETIME(6)   NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
        PRIMARY KEY (\`id\`),
        CONSTRAINT \`fk_sub_user\` FOREIGN KEY (\`user_id\`) REFERENCES \`users\`(\`id\`),
        CONSTRAINT \`fk_sub_plan\` FOREIGN KEY (\`plan_id\`) REFERENCES \`plans\`(\`id\`)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS \`invoices\` (
        \`id\`               VARCHAR(36)   NOT NULL,
        \`user_id\`          VARCHAR(36)   NOT NULL,
        \`subscription_id\`  VARCHAR(36)   NOT NULL,
        \`plan_id\`          VARCHAR(36)   NOT NULL,
        \`amount\`           DECIMAL(10,2) NOT NULL,
        \`status\`           ENUM('pending','paid','void') NOT NULL DEFAULT 'pending',
        \`issued_at\`        DATETIME      NOT NULL,
        \`paid_at\`          DATETIME      NULL,
        \`created_at\`       DATETIME(6)   NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        \`updated_at\`       DATETIME(6)   NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
        PRIMARY KEY (\`id\`),
        CONSTRAINT \`fk_inv_user\` FOREIGN KEY (\`user_id\`) REFERENCES \`users\`(\`id\`),
        CONSTRAINT \`fk_inv_sub\`  FOREIGN KEY (\`subscription_id\`) REFERENCES \`subscriptions\`(\`id\`),
        CONSTRAINT \`fk_inv_plan\` FOREIGN KEY (\`plan_id\`) REFERENCES \`plans\`(\`id\`)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    // Seed default plans
    await queryRunner.query(`
      INSERT INTO \`plans\` (\`id\`, \`name\`, \`tier\`, \`price\`, \`features\`) VALUES
      ('plan-bronze-001', 'Bronce', 'bronze', 9.99,  '{"maxUsers":1,"storageGB":5,"supportLevel":"basic","apiAccess":false,"customReports":false}'),
      ('plan-silver-001', 'Plata',  'silver', 29.99, '{"maxUsers":5,"storageGB":20,"supportLevel":"standard","apiAccess":true,"customReports":false}'),
      ('plan-gold-001',   'Oro',    'gold',   79.99, '{"maxUsers":20,"storageGB":100,"supportLevel":"premium","apiAccess":true,"customReports":true}')
      ON DUPLICATE KEY UPDATE \`id\`=\`id\`;
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE IF EXISTS `invoices`');
    await queryRunner.query('DROP TABLE IF EXISTS `subscriptions`');
    await queryRunner.query('DROP TABLE IF EXISTS `plans`');
    await queryRunner.query('DROP TABLE IF EXISTS `users`');
  }
}

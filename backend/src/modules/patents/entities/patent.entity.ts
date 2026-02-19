import { 
  Entity, 
  ObjectIdColumn,
  ObjectId,
  Column, 
  CreateDateColumn, 
  UpdateDateColumn,
  BeforeInsert,
} from 'typeorm';

export enum PatentStatus {
  UPLOADED = 'uploaded',
  PROCESSING = 'processing',
  ANALYZED = 'analyzed',
  FAILED = 'failed',
}

@Entity('patents')
export class Patent {
  @ObjectIdColumn()
  _id: ObjectId;

  @Column()
  id: string;

  @Column()
  title: string;

  @Column({ nullable: true })
  description: string;

  @Column({ nullable: true })
  extractedText: string;

  @Column({ nullable: true })
  originalFileName: string;

  @Column({ nullable: true })
  filePath: string;

  @Column({ nullable: true })
  fileUrl: string;

  @Column({ nullable: true })
  inventors: string[];

  @Column({ nullable: true })
  patentNumber: string;

  @Column({ nullable: true })
  claims: string[];

  @Column({
    type: 'enum',
    enum: PatentStatus,
    default: PatentStatus.UPLOADED,
  })
  status: PatentStatus;

  @Column()
  userId: string;

  @Column({ nullable: true })
  metadata: Record<string, any>;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @Column({ nullable: true })
  comparisonResults: ComparisonResult[];

  @BeforeInsert()
  generateId() {
    if (this._id) {
      this.id = this._id.toString();
    }
  }
}

@Entity('comparison_results')
export class ComparisonResult {
  @ObjectIdColumn()
  _id: ObjectId;

  @Column()
  id: string;

  @Column()
  sourcePatentId: string;

  @Column({ nullable: true })
  comparePatentId: string;

  @Column({ nullable: true })
  externalPatentId: string;

  @Column({ nullable: true })
  externalPatentTitle: string;

  @Column({ nullable: true })
  externalPatentAbstract: string;

  @Column({ nullable: true })
  source: string;

  @Column({ default: 0 })
  similarityScore: number;

  @Column({ nullable: true })
  noveltyAnalysis: Record<string, any>;

  @Column({ nullable: true })
  additionalData: Record<string, any>;

  @CreateDateColumn()
  createdAt: Date;

  @Column({ nullable: true })
  sourcePatent: Patent;

  @BeforeInsert()
  generateId() {
    if (this._id) {
      this.id = this._id.toString();
    }
  }
}

@Entity('search_history')
export class SearchHistory {
  @ObjectIdColumn()
  _id: ObjectId;

  @Column()
  id: string;

  @Column()
  userId: string;

  @Column()
  searchQuery: string;

  @Column()
  searchSource: string;

  @Column({ nullable: true })
  searchResults: Record<string, any>;

  @Column({ nullable: true })
  searchFilters: Record<string, any>;

  @CreateDateColumn()
  createdAt: Date;

  @BeforeInsert()
  generateId() {
    if (this._id) {
      this.id = this._id.toString();
    }
  }
}
import { WorkItem, WorkItemStatus, WorkItemType, PullRequest, ReviewerVote, PullRequestStatus } from '../types.ts';
import { faker } from 'https://cdn.jsdelivr.net/npm/@faker-js/faker@8.4.1/+esm'
import { differenceInHours, differenceInDays } from 'date-fns';


const SQUADS = ['Frontend', 'Backend', 'Plataforma', 'Mobile', 'Dados'];
const ASSIGNEES = Array.from({ length: 15 }, () => faker.person.fullName());
const REPOSITORIES = ['WebApp-Principal', 'API-Gateway', 'Servico-Autenticacao', 'App-iOS', 'App-Android'];
const TAGS = ['Débito Técnico', 'UI/UX', 'Performance', 'Segurança', 'Refatoração', 'API', 'Banco de Dados', 'Mobile First', 'Feature Toggle'];

const createRandomWorkItem = (id: number): WorkItem => {
    const createdDate = faker.date.recent({ days: 90 });
    const status = faker.helpers.arrayElement(Object.values(WorkItemStatus));
    const closedDate = (status === WorkItemStatus.Concluido || status === WorkItemStatus.Fechado)
        ? faker.date.between({ from: createdDate, to: new Date() })
        : undefined;

    const performanceDays = closedDate ? differenceInDays(closedDate, createdDate) : 0;

    // Simulate time in status for bottleneck analysis
    let timeInStatusDays = {
        [WorkItemStatus.Novo]: 0,
        [WorkItemStatus.Ativo]: 0,
        [WorkItemStatus.EmProgresso]: 0,
        [WorkItemStatus.Resolvido]: 0,
    };

    if (performanceDays > 0) {
        let remainingDays = performanceDays;
        timeInStatusDays[WorkItemStatus.Ativo] = faker.number.float({ min: 0.1, max: Math.max(0.2, remainingDays * 0.2) });
        remainingDays -= timeInStatusDays[WorkItemStatus.Ativo];
        
        if (remainingDays > 0) {
            timeInStatusDays[WorkItemStatus.EmProgresso] = faker.number.float({ min: 0.1, max: Math.max(0.2, remainingDays * 0.7) });
            remainingDays -= timeInStatusDays[WorkItemStatus.EmProgresso];
        }
        if (remainingDays > 0) {
            timeInStatusDays[WorkItemStatus.Resolvido] = Math.max(0, remainingDays);
        }
    }
        
    return {
        id,
        title: faker.hacker.phrase(),
        status,
        assignee: faker.helpers.arrayElement(ASSIGNEES),
        area: faker.commerce.department(),
        type: faker.helpers.arrayElement(Object.values(WorkItemType)),
        createdDate,
        closedDate,
        priority: faker.number.int({ min: 1, max: 4 }),
        complexity: faker.number.int({ min: 1, max: 5 }),
        squad: faker.helpers.arrayElement(SQUADS),
        client: faker.company.name(),
        version: `v${faker.system.semver()}`,
        platform: faker.helpers.arrayElement(['Web', 'iOS', 'Android', 'API']),
        rootCauseReason: faker.lorem.sentence(),
        reoccurrence: faker.datatype.boolean(0.2),
        performanceDays,
        tags: faker.helpers.arrayElements(TAGS, { min: 0, max: 3 }),
        timeInStatusDays,
    };
};

const createRandomPullRequest = (id: number): PullRequest => {
    const createdDate = faker.date.recent({ days: 90 });
    const status = faker.helpers.arrayElement(Object.values(PullRequestStatus));
    let closedDate: Date | undefined = undefined;
    let lifetimeHours: number | undefined = undefined;

    if (status !== PullRequestStatus.Ativo) {
        closedDate = faker.date.between({ from: createdDate, to: new Date() });
        lifetimeHours = differenceInHours(closedDate, createdDate);
    }
    
    return {
        id,
        title: `feat: ${faker.hacker.verb()} ${faker.hacker.noun()}`,
        author: faker.helpers.arrayElement(ASSIGNEES),
        repository: faker.helpers.arrayElement(REPOSITORIES),
        status,
        reviewers: Array.from({ length: faker.number.int({ min: 1, max: 4 }) }, () => ({
            name: faker.helpers.arrayElement(ASSIGNEES),
            vote: faker.helpers.arrayElement(Object.values(ReviewerVote).map(v => Number(v)).filter(v => !isNaN(v))) as ReviewerVote,
        })),
        createdDate,
        closedDate,
        lifetimeHours,
    };
};


export const getWorkItems = async (): Promise<WorkItem[]> => {
  await new Promise(resolve => setTimeout(resolve, 500)); // Simulate network delay
  const workItems = Array.from({ length: 300 }, (_, i) => createRandomWorkItem(i + 1));
  return workItems;
};


export const getPullRequests = async (): Promise<PullRequest[]> => {
    await new Promise(resolve => setTimeout(resolve, 500));
    const pullRequests = Array.from({ length: 200 }, (_, i) => createRandomPullRequest(i + 1));
    return pullRequests;
};